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
use std::io::Write;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

const DAMAGED_VAULT: &str = "The vault file is damaged and could not be read.";
const NEWER_VAULT: &str =
    "This vault was saved by a newer version of Caraxes. Please update the app.";
const VAULT_FORMAT: u32 = 2;
const VAULT_FILES: [&str; 3] = ["vault.caraxes", "vault.salt", "vault.hash"];
const CHANGE_MARKER: &str = "vault.change";

#[derive(Serialize, Deserialize)]
pub struct PasswordEntry {
    #[serde(default)]
    pub id: u64,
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
            id: 0,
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
    #[serde(default)]
    pub id: u64,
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
            id: 0,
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

pub fn verify_master_password(password: &str, stored_hash: &str) -> Result<bool, String> {
    let parsed_hash = PasswordHash::new(stored_hash)
        .map_err(|_| "The password file is damaged and could not be read.".to_string())?;
    let argon2 = Argon2::default();

    Ok(argon2
        .verify_password(password.as_bytes(), &parsed_hash)
        .is_ok())
}

pub fn check_master_password(password: &str) -> Result<(), String> {
    let has_letter = password.chars().any(|c| c.is_alphabetic());
    let has_number = password.chars().any(|c| c.is_ascii_digit());
    let has_symbol = password.chars().any(|c| !c.is_alphanumeric());
    if password.chars().count() < 8 || !has_letter || !has_number || !has_symbol {
        return Err(
            "Master password must be at least 8 characters and include a letter, a number and a symbol."
                .to_string(),
        );
    }
    Ok(())
}

pub fn change_master_password(
    dir: &Path,
    old_password: &str,
    new_password: &str,
) -> Result<[u8; 32], String> {
    recover_password_change(dir)?;

    let hash_path = dir.join("vault.hash");
    let stored_hash = fs::read_to_string(&hash_path).map_err(|e| e.to_string())?;

    if !verify_master_password(old_password, &stored_hash)? {
        return Err("Incorrect current password.".to_string());
    }
    check_master_password(new_password)?;

    let salt_path = dir.join("vault.salt");
    let old_salt = load_salt(salt_path.to_str().unwrap())?;
    let old_key = derive_key(old_password, &old_salt);

    let vault_path = dir.join("vault.caraxes");
    let vault = load_vault(&old_key, vault_path.to_str().unwrap())?;

    let new_salt = generate_salt();
    let new_key = derive_key(new_password, &new_salt);
    let new_hash = hash_master_password(new_password);

    // The marker is written only once all three new files are complete
    let staged_vault = staged_path(dir, "vault.caraxes");
    save_vault(&vault, &new_key, staged_vault.to_str().unwrap())?;
    save_salt(&new_salt, staged_path(dir, "vault.salt").to_str().unwrap())?;
    save_hash(&new_hash, staged_path(dir, "vault.hash").to_str().unwrap())?;
    write_file(&dir.join(CHANGE_MARKER), b"").map_err(|e| e.to_string())?;

    recover_password_change(dir).map_err(|_| {
        "Saving did not finish. Lock the vault and unlock with your new password.".to_string()
    })?;

    Ok(new_key)
}

/// Finishes or discards a master password change that was interrupted.
pub fn recover_password_change(dir: &Path) -> Result<(), String> {
    let marker = dir.join(CHANGE_MARKER);
    let committed = marker.exists();

    for name in VAULT_FILES {
        let staged = staged_path(dir, name);
        if !staged.exists() {
            continue;
        }
        let result = if committed {
            fs::rename(&staged, dir.join(name))
        } else {
            fs::remove_file(&staged)
        };
        result.map_err(|e| e.to_string())?;
    }

    if committed {
        fs::remove_file(&marker).map_err(|e| e.to_string())?;
    }

    Ok(())
}

fn staged_path(dir: &Path, name: &str) -> PathBuf {
    dir.join(format!("{name}.new"))
}

// Writes to a temporary file first so an interrupted save keeps the old file intact
fn write_file(path: &Path, contents: &[u8]) -> std::io::Result<()> {
    let mut temp = path.as_os_str().to_owned();
    temp.push(".tmp");

    let mut file = fs::File::create(&temp)?;
    file.write_all(contents)?;
    file.sync_all()?;
    drop(file);

    fs::rename(&temp, path)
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

pub fn decrypt_password(
    key: &[u8; 32],
    ciphertext: &[u8],
    nonce_bytes: &[u8],
) -> Result<String, String> {
    if nonce_bytes.len() != 12 {
        return Err(DAMAGED_VAULT.to_string());
    }

    let cipher = Aes256Gcm::new(Key::<Aes256Gcm>::from_slice(key));
    let nonce = Nonce::from_slice(nonce_bytes);

    let plaintext = cipher
        .decrypt(nonce, ciphertext)
        .map_err(|_| DAMAGED_VAULT.to_string())?;

    String::from_utf8(plaintext).map_err(|_| DAMAGED_VAULT.to_string())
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
    #[serde(default)]
    pub next_id: u64,
    #[serde(default)]
    pub format: u32,
}

impl Vault {
    pub fn new() -> Vault {
        Vault {
            entries: Vec::new(),
            notes: Vec::new(),
            cards: Vec::new(),
            identities: Vec::new(),
            next_id: 1,
            format: VAULT_FORMAT,
        }
    }

    pub fn assign_ids(&mut self) {
        let mut ids: Vec<&mut u64> = self
            .entries
            .iter_mut()
            .map(|e| &mut e.id)
            .chain(self.notes.iter_mut().map(|n| &mut n.id))
            .chain(self.cards.iter_mut().map(|c| &mut c.id))
            .chain(self.identities.iter_mut().map(|i| &mut i.id))
            .collect();
        let highest = ids.iter().map(|id| **id).max().unwrap_or(0);
        let mut next = self.next_id.max(highest + 1);

        for id in ids.iter_mut().filter(|id| ***id == 0) {
            **id = next;
            next += 1;
        }

        self.next_id = next;
    }
}

pub fn save_vault(vault: &Vault, key: &[u8; 32], path: &str) -> Result<(), String> {
    let json = serde_json::to_string(vault).expect("failed to serialize vault");
    let (ciphertext, nonce) = encrypt_password(key, &json);

    let combined = (nonce, ciphertext);
    let combined_json = serde_json::to_string(&combined).expect("failed to serialize wrapper");

    write_file(Path::new(path), combined_json.as_bytes())
        .map_err(|e| format!("Could not save the vault: {e}"))
}

pub fn load_vault(key: &[u8; 32], path: &str) -> Result<Vault, String> {
    let combined_json =
        fs::read_to_string(path).map_err(|e| format!("Could not read the vault file: {e}"))?;
    let (nonce, ciphertext): (Vec<u8>, Vec<u8>) =
        serde_json::from_str(&combined_json).map_err(|_| DAMAGED_VAULT.to_string())?;

    let json = decrypt_password(key, &ciphertext, &nonce)?;
    let mut vault: Vault = serde_json::from_str(&json).map_err(|_| DAMAGED_VAULT.to_string())?;
    if vault.format > VAULT_FORMAT {
        return Err(NEWER_VAULT.to_string());
    }
    vault.format = VAULT_FORMAT;
    for identity in vault.identities.iter_mut() {
        identity.migrate_legacy();
    }
    vault.assign_ids();
    Ok(vault)
}

pub fn generate_salt() -> [u8; 16] {
    let mut salt = [0u8; 16];
    OsRng.fill_bytes(&mut salt);
    salt
}

pub fn save_salt(salt: &[u8; 16], path: &str) -> Result<(), String> {
    write_file(Path::new(path), salt).map_err(|e| format!("Could not save the salt file: {e}"))
}

pub fn save_hash(hash: &str, path: &str) -> Result<(), String> {
    write_file(Path::new(path), hash.as_bytes())
        .map_err(|e| format!("Could not save the password file: {e}"))
}

pub fn load_salt(path: &str) -> Result<[u8; 16], String> {
    let bytes = fs::read(path).map_err(|e| format!("Could not read the salt file: {e}"))?;
    bytes
        .try_into()
        .map_err(|_| "The salt file is damaged and could not be read.".to_string())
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

pub fn toggle_favorite(vault: &mut Vault, id: u64) -> bool {
    if let Some(entry) = vault.entries.iter_mut().find(|e| e.id == id) {
        entry.is_favorite = !entry.is_favorite;
        true
    } else {
        false
    }
}

pub fn soft_delete_entry(vault: &mut Vault, id: u64) -> bool {
    if let Some(entry) = vault.entries.iter_mut().find(|e| e.id == id) {
        entry.is_deleted = true;
        true
    } else {
        false
    }
}

pub fn account_taken(vault: &Vault, site: &str, username: &str, ignore_id: u64) -> bool {
    vault.entries.iter().any(|e| {
        e.id != ignore_id
            && !e.is_deleted
            && e.site.trim().eq_ignore_ascii_case(site.trim())
            && e.username.trim().eq_ignore_ascii_case(username.trim())
    })
}

pub fn restore_entry(vault: &mut Vault, id: u64) -> Result<(), String> {
    let index = vault
        .entries
        .iter()
        .position(|e| e.id == id)
        .ok_or("Entry not found.")?;
    let entry = &vault.entries[index];
    if account_taken(vault, &entry.site, &entry.username, id) {
        return Err(format!(
            "An entry for '{}' with this username already exists.",
            entry.site
        ));
    }
    vault.entries[index].is_deleted = false;
    Ok(())
}

pub fn permanently_delete_entry(vault: &mut Vault, id: u64) -> bool {
    let original_len = vault.entries.len();
    vault.entries.retain(|e| e.id != id);
    vault.entries.len() != original_len
}

pub fn toggle_note_favorite(vault: &mut Vault, id: u64) -> bool {
    if let Some(note) = vault.notes.iter_mut().find(|n| n.id == id) {
        note.is_favorite = !note.is_favorite;
        true
    } else {
        false
    }
}

pub fn soft_delete_note(vault: &mut Vault, id: u64) -> bool {
    if let Some(note) = vault.notes.iter_mut().find(|n| n.id == id) {
        note.is_deleted = true;
        true
    } else {
        false
    }
}

pub fn restore_note(vault: &mut Vault, id: u64) -> bool {
    if let Some(note) = vault.notes.iter_mut().find(|n| n.id == id) {
        note.is_deleted = false;
        true
    } else {
        false
    }
}

pub fn permanently_delete_note(vault: &mut Vault, id: u64) -> bool {
    let original_len = vault.notes.len();
    vault.notes.retain(|n| n.id != id);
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

    let duplicate_count = active
        .iter()
        .filter(|e| active.iter().filter(|o| o.password == e.password).count() > 1)
        .count();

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
    #[serde(default)]
    pub id: u64,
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
            id: 0,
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

pub fn toggle_card_favorite(vault: &mut Vault, id: u64) -> bool {
    if let Some(c) = vault.cards.iter_mut().find(|c| c.id == id) {
        c.is_favorite = !c.is_favorite;
        true
    } else {
        false
    }
}

pub fn soft_delete_card(vault: &mut Vault, id: u64) -> bool {
    if let Some(c) = vault.cards.iter_mut().find(|c| c.id == id) {
        c.is_deleted = true;
        true
    } else {
        false
    }
}

pub fn card_name_taken(vault: &Vault, nickname: &str, ignore_id: u64) -> bool {
    vault
        .cards
        .iter()
        .any(|c| c.id != ignore_id && !c.is_deleted && c.nickname.eq_ignore_ascii_case(nickname))
}

pub fn restore_card(vault: &mut Vault, id: u64) -> Result<(), String> {
    let index = vault
        .cards
        .iter()
        .position(|c| c.id == id)
        .ok_or("Card not found.")?;
    let nickname = &vault.cards[index].nickname;
    if card_name_taken(vault, nickname, id) {
        return Err(format!("A card named '{}' already exists.", nickname));
    }
    vault.cards[index].is_deleted = false;
    Ok(())
}

pub fn permanently_delete_card(vault: &mut Vault, id: u64) -> bool {
    let original_len = vault.cards.len();
    vault.cards.retain(|c| c.id != id);
    vault.cards.len() != original_len
}

#[derive(Serialize, Deserialize, Clone)]
pub struct IdentityEntry {
    #[serde(default)]
    pub id: u64,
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
            id: 0,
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

pub fn toggle_identity_favorite(vault: &mut Vault, id: u64) -> bool {
    if let Some(i) = vault.identities.iter_mut().find(|i| i.id == id) {
        i.is_favorite = !i.is_favorite;
        true
    } else {
        false
    }
}

pub fn soft_delete_identity(vault: &mut Vault, id: u64) -> bool {
    if let Some(i) = vault.identities.iter_mut().find(|i| i.id == id) {
        i.is_deleted = true;
        true
    } else {
        false
    }
}

pub fn identity_name_taken(vault: &Vault, label: &str, ignore_id: u64) -> bool {
    vault
        .identities
        .iter()
        .any(|i| i.id != ignore_id && !i.is_deleted && i.label.eq_ignore_ascii_case(label))
}

pub fn restore_identity(vault: &mut Vault, id: u64) -> Result<(), String> {
    let index = vault
        .identities
        .iter()
        .position(|i| i.id == id)
        .ok_or("Identity not found.")?;
    let label = &vault.identities[index].label;
    if identity_name_taken(vault, label, id) {
        return Err(format!("An identity named '{}' already exists.", label));
    }
    vault.identities[index].is_deleted = false;
    Ok(())
}

pub fn permanently_delete_identity(vault: &mut Vault, id: u64) -> bool {
    let original_len = vault.identities.len();
    vault.identities.retain(|i| i.id != id);
    vault.identities.len() != original_len
}
