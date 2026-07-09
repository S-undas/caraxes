fn main() {
    let entry = vault_core::PasswordEntry {
        site: String::from("github.com"),
        username: String::from("daenerys"),
        password: String::from("dracarys123"),
    };

    println!("Site: {}", entry.site);
    println!("Username: {}", entry.username);
    println!("Password: {}", entry.password);
}