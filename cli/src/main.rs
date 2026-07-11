fn main() {
    let master_password = "correct horse battery staple";
    let hashed = vault_core::hash_master_password(master_password);

    println!("Master password hash: {}", hashed);
}