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

#[derive(Serialize, Deserialize)]
pub struct PasswordEntry {
    pub site: String,
    pub username: String,
    pub password: String,
}

impl PasswordEntry {
    pub fn new(site: String, username: String, password: String) -> PasswordEntry {
        PasswordEntry {
            site,
            username,
            password,
        }
    }
}

impl fmt::Display for PasswordEntry {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{} | {} | {}", self.site, self.username, self.password)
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
}

impl Vault {
    pub fn new() -> Vault {
        Vault {
            entries: Vec::new(),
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
    serde_json::from_str(&json).expect("failed to deserialize vault")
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

    if length >= 16 && variety_count >= 3 
    {
        "Strong"
    } 
    else if length >= 10 && variety_count >= 2 
    {
        "Medium"
    } 
    else 
    {
        "Weak"
    }
}
