#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
fn init_vault(password: String) -> Result<(), String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;

    let salt = vault_core::generate_salt();
    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    vault_core::save_salt(&salt, salt_path.to_str().unwrap());

    let hash = vault_core::hash_master_password(&password);
    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    std::fs::write(&hash_path, hash).map_err(|e| e.to_string())?;

    let key = vault_core::derive_key(&password, &salt);
    let vault = vault_core::Vault::new();
    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap());

    Ok(())
}

#[tauri::command]
fn vault_exists() -> bool {
    let mut path = dirs::home_dir().expect("could not find home directory");
    path.push(".caraxes");
    path.push("vault.hash");
    path.exists()
}

#[tauri::command]
fn unlock_vault(password: String) -> Result<Vec<vault_core::PasswordEntry>, String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");

    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    let stored_hash =
        std::fs::read_to_string(&hash_path).map_err(|_| "No vault found.".to_string())?;

    if !vault_core::verify_master_password(&password, &stored_hash) {
        return Err("Incorrect master password.".to_string());
    }

    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    let salt = vault_core::load_salt(salt_path.to_str().unwrap());

    let key = vault_core::derive_key(&password, &salt);

    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    let vault = vault_core::load_vault(&key, vault_path.to_str().unwrap());

    Ok(vault.entries)
}

#[tauri::command]
fn add_entry(
    password: String,
    site: String,
    username: String,
    entry_password: String,
) -> Result<(), String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");

    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    let stored_hash =
        std::fs::read_to_string(&hash_path).map_err(|_| "No vault found.".to_string())?;
    if !vault_core::verify_master_password(&password, &stored_hash) {
        return Err("Incorrect master password.".to_string());
    }

    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    let salt = vault_core::load_salt(salt_path.to_str().unwrap());
    let key = vault_core::derive_key(&password, &salt);

    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap());

    vault.entries.push(vault_core::PasswordEntry::new(
        site,
        username,
        entry_password,
    ));
    vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap());

    Ok(())
}

#[tauri::command]
fn get_entry(password: String, site: String) -> Result<vault_core::PasswordEntry, String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");

    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    let stored_hash =
        std::fs::read_to_string(&hash_path).map_err(|_| "No vault found.".to_string())?;
    if !vault_core::verify_master_password(&password, &stored_hash) {
        return Err("Incorrect master password.".to_string());
    }

    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    let salt = vault_core::load_salt(salt_path.to_str().unwrap());
    let key = vault_core::derive_key(&password, &salt);

    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    let vault = vault_core::load_vault(&key, vault_path.to_str().unwrap());

    vault
        .entries
        .into_iter()
        .find(|e| e.site == site)
        .ok_or_else(|| format!("No entry found for site: {}", site))
}

#[tauri::command]
fn update_entry(password: String, site: String, new_password: String) -> Result<(), String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");

    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    let stored_hash =
        std::fs::read_to_string(&hash_path).map_err(|_| "No vault found.".to_string())?;
    if !vault_core::verify_master_password(&password, &stored_hash) {
        return Err("Incorrect master password.".to_string());
    }

    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    let salt = vault_core::load_salt(salt_path.to_str().unwrap());
    let key = vault_core::derive_key(&password, &salt);

    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap());

    match vault.entries.iter_mut().find(|e| e.site == site) {
        Some(entry) => {
            entry.password = new_password;
            vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap());
            Ok(())
        }
        None => Err(format!("No entry found for site: {}", site)),
    }
}

#[tauri::command]
fn delete_entry(password: String, site: String) -> Result<(), String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");

    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    let stored_hash =
        std::fs::read_to_string(&hash_path).map_err(|_| "No vault found.".to_string())?;
    if !vault_core::verify_master_password(&password, &stored_hash) {
        return Err("Incorrect master password.".to_string());
    }

    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    let salt = vault_core::load_salt(salt_path.to_str().unwrap());
    let key = vault_core::derive_key(&password, &salt);

    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap());

    let original_len = vault.entries.len();
    vault.entries.retain(|e| e.site != site);

    if vault.entries.len() == original_len {
        Err(format!("No entry found for site: {}", site))
    } else {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap());
        Ok(())
    }
}

#[tauri::command]
fn generate_password_cmd(
    length: usize,
    uppercase: bool,
    lowercase: bool,
    numbers: bool,
    symbols: bool,
) -> String {
    vault_core::generate_password(length, uppercase, lowercase, numbers, symbols)
}

#[tauri::command]
fn password_strength_cmd(password: String) -> String {
    vault_core::password_strength(&password).to_string()
}

#[tauri::command]
fn toggle_favorite_cmd(password: String, site: String) -> Result<(), String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");

    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    let stored_hash =
        std::fs::read_to_string(&hash_path).map_err(|_| "No vault found.".to_string())?;
    if !vault_core::verify_master_password(&password, &stored_hash) {
        return Err("Incorrect master password.".to_string());
    }

    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    let salt = vault_core::load_salt(salt_path.to_str().unwrap());
    let key = vault_core::derive_key(&password, &salt);

    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap());

    if vault_core::toggle_favorite(&mut vault, &site) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap());
        Ok(())
    } else {
        Err(format!("No entry found for site: {}", site))
    }
}

#[tauri::command]
fn soft_delete_cmd(password: String, site: String) -> Result<(), String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");

    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    let stored_hash =
        std::fs::read_to_string(&hash_path).map_err(|_| "No vault found.".to_string())?;
    if !vault_core::verify_master_password(&password, &stored_hash) {
        return Err("Incorrect master password.".to_string());
    }

    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    let salt = vault_core::load_salt(salt_path.to_str().unwrap());
    let key = vault_core::derive_key(&password, &salt);

    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap());

    if vault_core::soft_delete_entry(&mut vault, &site) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap());
        Ok(())
    } else {
        Err(format!("No entry found for site: {}", site))
    }
}

#[tauri::command]
fn restore_cmd(password: String, site: String) -> Result<(), String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");

    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    let stored_hash =
        std::fs::read_to_string(&hash_path).map_err(|_| "No vault found.".to_string())?;
    if !vault_core::verify_master_password(&password, &stored_hash) {
        return Err("Incorrect master password.".to_string());
    }

    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    let salt = vault_core::load_salt(salt_path.to_str().unwrap());
    let key = vault_core::derive_key(&password, &salt);

    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap());

    if vault_core::restore_entry(&mut vault, &site) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap());
        Ok(())
    } else {
        Err(format!("No entry found for site: {}", site))
    }
}

#[tauri::command]
fn permanently_delete_cmd(password: String, site: String) -> Result<(), String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");

    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    let stored_hash =
        std::fs::read_to_string(&hash_path).map_err(|_| "No vault found.".to_string())?;
    if !vault_core::verify_master_password(&password, &stored_hash) {
        return Err("Incorrect master password.".to_string());
    }

    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    let salt = vault_core::load_salt(salt_path.to_str().unwrap());
    let key = vault_core::derive_key(&password, &salt);

    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap());

    if vault_core::permanently_delete_entry(&mut vault, &site) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap());
        Ok(())
    } else {
        Err(format!("No entry found for site: {}", site))
    }
}

#[tauri::command]
fn get_stats(password: String) -> Result<(usize, usize, usize, usize), String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");

    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    let stored_hash =
        std::fs::read_to_string(&hash_path).map_err(|_| "No vault found.".to_string())?;
    if !vault_core::verify_master_password(&password, &stored_hash) {
        return Err("Incorrect master password.".to_string());
    }

    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    let salt = vault_core::load_salt(salt_path.to_str().unwrap());
    let key = vault_core::derive_key(&password, &salt);

    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    let vault = vault_core::load_vault(&key, vault_path.to_str().unwrap());

    let stats = vault_core::compute_stats(&vault);
    Ok((
        stats.total,
        stats.weak,
        stats.duplicates,
        stats.recently_added,
    ))
}

#[tauri::command]
fn update_entry_full(
    password: String,
    site: String,
    new_username: String,
    new_password: String,
) -> Result<(), String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");

    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    let stored_hash = std::fs::read_to_string(&hash_path).map_err(|_| "No vault found.".to_string())?;
    if !vault_core::verify_master_password(&password, &stored_hash) {
        return Err("Incorrect master password.".to_string());
    }

    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    let salt = vault_core::load_salt(salt_path.to_str().unwrap());
    let key = vault_core::derive_key(&password, &salt);

    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap());

    match vault.entries.iter_mut().find(|e| e.site == site) {
        Some(entry) => {
            entry.username = new_username;
            entry.password = new_password;
            vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap());
            Ok(())
        }
        None => Err(format!("No entry found for site: {}", site)),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            greet,
            vault_exists,
            unlock_vault,
            init_vault,
            add_entry,
            update_entry,
            delete_entry,
            get_entry,
            generate_password_cmd,
            password_strength_cmd,
            toggle_favorite_cmd,
            soft_delete_cmd,
            restore_cmd,
            permanently_delete_cmd,
            get_stats, update_entry_full
        ])
        .plugin(tauri_plugin_clipboard_manager::init())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
