use std::fmt;
use argon2::{Argon2, PasswordHasher};
use argon2::password_hash::SaltString;
use rand_core::OsRng;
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