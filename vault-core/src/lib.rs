use aes_gcm::aead::rand_core::RngCore;
use aes_gcm::aead::{Aead, OsRng as AesOsRng};
use aes_gcm::{Aes256Gcm, Key, KeyInit, Nonce};
use argon2::password_hash::SaltString;
use argon2::{Argon2, PasswordHasher};
use argon2::{PasswordHash, PasswordVerifier};
use rand_core::OsRng;
use serde::{Deserialize, Serialize};
use std::fmt;
use std::fs;
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Serialize, Deserialize)]
pub struct PasswordEntry {
    pub site: String,
    pub username: String,
    pub password: String,
    #[serde(default)]
    pub is_favorite: bool,
    #[serde(default)]
    pub is_deleted: bool,
    #[serde(default)]
    pub created_at: u64,
}

impl PasswordEntry {
    pub fn new(site: String, username: String, password: String) -> PasswordEntry {
        let created_at = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_secs())
            .unwrap_or(0);

        PasswordEntry {
            site,
            username,
            password,
            is_favorite: false,
            is_deleted: false,
            created_at,
        }
    }
}

impl fmt::Display for PasswordEntry {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{} | {} | {}", self.site, self.username, self.password)
    }
}

#[derive(Serialize, Deserialize, Clone)]
pub struct NoteEntry {
    pub title: String,
    pub body: String,
    pub category: String,
    #[serde(default)]
    pub is_favorite: bool,
    #[serde(default)]
    pub is_deleted: bool,
    #[serde(default)]
    pub created_at: u64,
    #[serde(default)]
    pub updated_at: u64,
}

pub fn now_timestamp() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

impl NoteEntry {
    pub fn new(title: String, body: String, category: String) -> NoteEntry {
        let now = now_timestamp();
        NoteEntry {
            title,
            body,
            category,
            is_favorite: false,
            is_deleted: false,
            created_at: now,
            updated_at: now,
        }
    }
}

pub fn hash_master_password(password: &str) -> String {
    let salt = SaltString::generate(&mut OsRng);
    let argon2 = Argon2::default();

    let hash = argon2
        .hash_password(password.as_bytes(), &salt)
        .expect("failed to hash password");

    hash.to_string()
}

pub fn verify_master_password(password: &str, stored_hash: &str) -> bool {
    let parsed_hash = PasswordHash::new(stored_hash).expect("invalid stored hash format");
    let argon2 = Argon2::default();

    argon2
        .verify_password(password.as_bytes(), &parsed_hash)
        .is_ok()
}

pub fn change_master_password(
    dir: &std::path::Path,
    old_password: &str,
    new_password: &str,
) -> Result<[u8; 32], String> {
    let mut hash_path = dir.to_path_buf();
    hash_path.push("vault.hash");
    let stored_hash = std::fs::read_to_string(&hash_path).map_err(|e| e.to_string())?;

    if !verify_master_password(old_password, &stored_hash) {
        return Err("Incorrect current password.".to_string());
    }

    let mut salt_path = dir.to_path_buf();
    salt_path.push("vault.salt");
    let old_salt = load_salt(salt_path.to_str().unwrap());
    let old_key = derive_key(old_password, &old_salt);

    let mut vault_path = dir.to_path_buf();
    vault_path.push("vault.caraxes");
    let vault = load_vault(&old_key, vault_path.to_str().unwrap());

    let new_salt = generate_salt();
    let new_key = derive_key(new_password, &new_salt);
    save_vault(&vault, &new_key, vault_path.to_str().unwrap());
    save_salt(&new_salt, salt_path.to_str().unwrap());

    let new_hash = hash_master_password(new_password);
    std::fs::write(&hash_path, new_hash).map_err(|e| e.to_string())?;

    Ok(new_key)
}

pub fn encrypt_password(key: &[u8; 32], plaintext: &str) -> (Vec<u8>, Vec<u8>) {
    let cipher = Aes256Gcm::new(Key::<Aes256Gcm>::from_slice(key));

    let mut nonce_bytes = [0u8; 12];
    AesOsRng.fill_bytes(&mut nonce_bytes);
    let nonce = Nonce::from_slice(&nonce_bytes);

    let ciphertext = cipher
        .encrypt(nonce, plaintext.as_bytes())
        .expect("encryption failed");

    (ciphertext, nonce_bytes.to_vec())
}

pub fn decrypt_password(key: &[u8; 32], ciphertext: &[u8], nonce_bytes: &[u8]) -> String {
    let cipher = Aes256Gcm::new(Key::<Aes256Gcm>::from_slice(key));
    let nonce = Nonce::from_slice(nonce_bytes);

    let plaintext = cipher
        .decrypt(nonce, ciphertext)
        .expect("decryption failed");

    String::from_utf8(plaintext).expect("invalid utf8")
}

pub fn derive_key(password: &str, salt: &[u8]) -> [u8; 32] {
    let argon2 = Argon2::default();
    let mut key = [0u8; 32];

    argon2
        .hash_password_into(password.as_bytes(), salt, &mut key)
        .expect("failed to derive key");

    key
}

#[derive(Serialize, Deserialize)]
pub struct Vault {
    pub entries: Vec<PasswordEntry>,
    #[serde(default)]
    pub notes: Vec<NoteEntry>,
    #[serde(default)]
    pub cards: Vec<CardEntry>,
    #[serde(default)]
    pub identities: Vec<IdentityEntry>,
}

impl Vault {
    pub fn new() -> Vault {
        Vault {
            entries: Vec::new(),
            notes: Vec::new(),
            cards: Vec::new(),
            identities: Vec::new(),
        }
    }
}

pub fn save_vault(vault: &Vault, key: &[u8; 32], path: &str) {
    let json = serde_json::to_string(vault).expect("failed to serialize vault");
    let (ciphertext, nonce) = encrypt_password(key, &json);

    let combined = (nonce, ciphertext);
    let combined_json = serde_json::to_string(&combined).expect("failed to serialize wrapper");

    fs::write(path, combined_json).expect("failed to write vault file");
}

pub fn load_vault(key: &[u8; 32], path: &str) -> Vault {
    let combined_json = fs::read_to_string(path).expect("failed to read vault file");
    let (nonce, ciphertext): (Vec<u8>, Vec<u8>) =
        serde_json::from_str(&combined_json).expect("failed to parse vault file");

    let json = decrypt_password(key, &ciphertext, &nonce);
    let mut vault: Vault = serde_json::from_str(&json).expect("failed to deserialize vault");
    for identity in vault.identities.iter_mut() {
        identity.migrate_legacy();
    }
    vault
}

pub fn generate_salt() -> [u8; 16] {
    let mut salt = [0u8; 16];
    OsRng.fill_bytes(&mut salt);
    salt
}

pub fn save_salt(salt: &[u8; 16], path: &str) {
    fs::write(path, salt).expect("failed to write salt file");
}

pub fn load_salt(path: &str) -> [u8; 16] {
    let bytes = fs::read(path).expect("failed to read salt file");
    let mut salt = [0u8; 16];
    salt.copy_from_slice(&bytes);
    salt
}

pub fn generate_password(
    length: usize,
    use_uppercase: bool,
    use_lowercase: bool,
    use_numbers: bool,
    use_symbols: bool,
) -> String {
    let mut charset = String::new();
    if use_uppercase {
        charset.push_str("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    }
    if use_lowercase {
        charset.push_str("abcdefghijklmnopqrstuvwxyz");
    }
    if use_numbers {
        charset.push_str("0123456789");
    }
    if use_symbols {
        charset.push_str("!@#$%^&*()-_=+[]{}");
    }

    if charset.is_empty() {
        return String::new();
    }

    let chars: Vec<char> = charset.chars().collect();
    let mut rng = rand::thread_rng();

    (0..length)
        .map(|_| {
            let idx = rand::Rng::gen_range(&mut rng, 0..chars.len());
            chars[idx]
        })
        .collect()
}

pub fn password_strength(password: &str) -> &'static str {
    let length = password.len();
    let has_upper = password.chars().any(|c| c.is_uppercase());
    let has_lower = password.chars().any(|c| c.is_lowercase());
    let has_number = password.chars().any(|c| c.is_numeric());
    let has_symbol = password.chars().any(|c| !c.is_alphanumeric());

    let variety_count = [has_upper, has_lower, has_number, has_symbol]
        .iter()
        .filter(|&&b| b)
        .count();

    if length >= 16 && variety_count >= 3 {
        "Strong"
    } else if length >= 10 && variety_count >= 2 {
        "Medium"
    } else {
        "Weak"
    }
}

pub fn toggle_favorite(vault: &mut Vault, site: &str) -> bool {
    if let Some(entry) = vault.entries.iter_mut().find(|e| e.site == site) {
        entry.is_favorite = !entry.is_favorite;
        true
    } else {
        false
    }
}

pub fn soft_delete_entry(vault: &mut Vault, site: &str) -> bool {
    if let Some(entry) = vault.entries.iter_mut().find(|e| e.site == site) {
        entry.is_deleted = true;
        true
    } else {
        false
    }
}

pub fn restore_entry(vault: &mut Vault, site: &str) -> bool {
    if let Some(entry) = vault.entries.iter_mut().find(|e| e.site == site) {
        entry.is_deleted = false;
        true
    } else {
        false
    }
}

pub fn permanently_delete_entry(vault: &mut Vault, site: &str) -> bool {
    let original_len = vault.entries.len();
    vault.entries.retain(|e| e.site != site);
    vault.entries.len() != original_len
}

pub fn toggle_note_favorite(vault: &mut Vault, title: &str) -> bool {
    if let Some(note) = vault.notes.iter_mut().find(|n| n.title == title) {
        note.is_favorite = !note.is_favorite;
        true
    } else {
        false
    }
}

pub fn soft_delete_note(vault: &mut Vault, title: &str) -> bool {
    if let Some(note) = vault.notes.iter_mut().find(|n| n.title == title) {
        note.is_deleted = true;
        true
    } else {
        false
    }
}

pub fn restore_note(vault: &mut Vault, title: &str) -> bool {
    if let Some(note) = vault.notes.iter_mut().find(|n| n.title == title) {
        note.is_deleted = false;
        true
    } else {
        false
    }
}

pub fn permanently_delete_note(vault: &mut Vault, title: &str) -> bool {
    let original_len = vault.notes.len();
    vault.notes.retain(|n| n.title != title);
    vault.notes.len() != original_len
}

pub struct VaultStats {
    pub total: usize,
    pub weak: usize,
    pub duplicates: usize,
    pub recently_added: usize,
}

pub fn compute_stats(vault: &Vault) -> VaultStats {
    let active: Vec<&PasswordEntry> = vault.entries.iter().filter(|e| !e.is_deleted).collect();

    let total = active.len();

    let weak = active
        .iter()
        .filter(|e| password_strength(&e.password) == "Weak")
        .count();

    let mut seen_passwords: Vec<&str> = Vec::new();
    let mut duplicate_count = 0;
    for entry in &active {
        if seen_passwords.contains(&entry.password.as_str()) {
            duplicate_count += 1;
        } else {
            seen_passwords.push(&entry.password);
        }
    }

    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    let seven_days_secs = 7 * 24 * 60 * 60;

    let recently_added = active
        .iter()
        .filter(|e| e.created_at > 0 && now.saturating_sub(e.created_at) <= seven_days_secs)
        .count();

    VaultStats {
        total,
        weak,
        duplicates: duplicate_count,
        recently_added,
    }
}

#[derive(Serialize, Deserialize, Clone)]
pub struct CardEntry {
    pub card_number: String,
    pub cardholder_name: String,
    pub expiry: String,
    pub cvv: String,
    pub nickname: String,
    pub issuer: String,
    pub theme: String,
    #[serde(default)]
    pub is_favorite: bool,
    #[serde(default)]
    pub is_deleted: bool,
    #[serde(default)]
    pub created_at: u64,
    #[serde(default)]
    pub updated_at: u64,
}

impl CardEntry {
    pub fn new(
        card_number: String,
        cardholder_name: String,
        expiry: String,
        cvv: String,
        nickname: String,
        issuer: String,
        theme: String,
    ) -> CardEntry {
        let now = now_timestamp();
        CardEntry {
            card_number,
            cardholder_name,
            expiry,
            cvv,
            nickname,
            issuer,
            theme,
            is_favorite: false,
            is_deleted: false,
            created_at: now,
            updated_at: now,
        }
    }
}

pub fn toggle_card_favorite(vault: &mut Vault, nickname: &str) -> bool {
    if let Some(c) = vault.cards.iter_mut().find(|c| c.nickname == nickname) {
        c.is_favorite = !c.is_favorite;
        true
    } else {
        false
    }
}

pub fn soft_delete_card(vault: &mut Vault, nickname: &str) -> bool {
    if let Some(c) = vault.cards.iter_mut().find(|c| c.nickname == nickname) {
        c.is_deleted = true;
        true
    } else {
        false
    }
}

pub fn restore_card(vault: &mut Vault, nickname: &str) -> bool {
    if let Some(c) = vault.cards.iter_mut().find(|c| c.nickname == nickname) {
        c.is_deleted = false;
        true
    } else {
        false
    }
}

pub fn permanently_delete_card(vault: &mut Vault, nickname: &str) -> bool {
    let original_len = vault.cards.len();
    vault.cards.retain(|c| c.nickname != nickname);
    vault.cards.len() != original_len
}

#[derive(Serialize, Deserialize, Clone)]
pub struct IdentityEntry {
    pub label: String,
    pub full_name: String,
    #[serde(default)]
    pub field2_label: String,
    #[serde(default)]
    pub field2_value: String,
    #[serde(default)]
    pub field3_label: String,
    #[serde(default)]
    pub field3_value: String,
    #[serde(default)]
    pub field4_label: String,
    #[serde(default)]
    pub field4_value: String,
    // Legacy fields: read from old vaults, never written back or sent to the UI
    #[serde(default, skip_serializing)]
    pub email: String,
    #[serde(default, skip_serializing)]
    pub phone: String,
    #[serde(default, skip_serializing)]
    pub address: String,
    #[serde(default)]
    pub is_favorite: bool,
    #[serde(default)]
    pub is_deleted: bool,
    #[serde(default)]
    pub created_at: u64,
    #[serde(default)]
    pub updated_at: u64,
}

impl IdentityEntry {
    pub fn new(
        label: String,
        full_name: String,
        field2_label: String,
        field2_value: String,
        field3_label: String,
        field3_value: String,
        field4_label: String,
        field4_value: String,
    ) -> IdentityEntry {
        let now = now_timestamp();
        IdentityEntry {
            label,
            full_name,
            field2_label,
            field2_value,
            field3_label,
            field3_value,
            field4_label,
            field4_value,
            email: String::new(),
            phone: String::new(),
            address: String::new(),
            is_favorite: false,
            is_deleted: false,
            created_at: now,
            updated_at: now,
        }
    }

    /// Moves old email/phone/address data into the new labeled fields.
    pub fn migrate_legacy(&mut self) {
        if self.field2_label.is_empty() {
            self.field2_label = "Email".to_string();
            self.field2_value = std::mem::take(&mut self.email);
        }
        if self.field3_label.is_empty() {
            self.field3_label = "Phone".to_string();
            self.field3_value = std::mem::take(&mut self.phone);
        }
        if self.field4_label.is_empty() {
            self.field4_label = "Address".to_string();
            self.field4_value = std::mem::take(&mut self.address);
        }
    }
}

pub fn toggle_identity_favorite(vault: &mut Vault, label: &str) -> bool {
    if let Some(i) = vault.identities.iter_mut().find(|i| i.label == label) {
        i.is_favorite = !i.is_favorite;
        true
    } else {
        false
    }
}

pub fn soft_delete_identity(vault: &mut Vault, label: &str) -> bool {
    if let Some(i) = vault.identities.iter_mut().find(|i| i.label == label) {
        i.is_deleted = true;
        true
    } else {
        false
    }
}

pub fn restore_identity(vault: &mut Vault, label: &str) -> bool {
    if let Some(i) = vault.identities.iter_mut().find(|i| i.label == label) {
        i.is_deleted = false;
        true
    } else {
        false
    }
}

pub fn permanently_delete_identity(vault: &mut Vault, label: &str) -> bool {
    let original_len = vault.identities.len();
    vault.identities.retain(|i| i.label != label);
    vault.identities.len() != original_len
}
