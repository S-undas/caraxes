fn main() {
    let entry = vault_core::PasswordEntry::new(
        String::from("github.com"),
        String::from("daenerys"),
        String::from("dracarys123"),
    );

    println!("{}", entry);
}