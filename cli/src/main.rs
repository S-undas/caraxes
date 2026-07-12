fn main() {
    let key = [0u8; 32]; // placeholder key for testing

    let (ciphertext, nonce) = vault_core::encrypt_password(&key, "dracarys123");
    println!("Encrypted: {:?}", ciphertext);

    let decrypted = vault_core::decrypt_password(&key, &ciphertext, &nonce);
    println!("Decrypted: {}", decrypted);
}