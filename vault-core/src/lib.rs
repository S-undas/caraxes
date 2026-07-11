use std::fmt;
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