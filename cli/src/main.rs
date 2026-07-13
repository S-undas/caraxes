fn main() {
    let master_password = "correct horse battery staple";
    let salt = b"some_fixed_salt_bytes_16"; // placeholder for now — real one gets generated once and saved

    let key = vault_core::derive_key(master_password, salt);

    let (ciphertext, nonce) = vault_core::encrypt_password(&key, "dracarys123");
    println!("Encrypted: {:?}", ciphertext);

    let decrypted = vault_core::decrypt_password(&key, &ciphertext, &nonce);
    println!("Decrypted: {}", decrypted);
}