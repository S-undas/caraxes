use std::sync::Mutex;
use tauri::State;

struct AppState {
    key: Mutex<Option<[u8; 32]>>,
}

fn vault_dir() -> Result<std::path::PathBuf, String> {
    let mut dir = dirs::home_dir().ok_or("could not find home directory")?;
    dir.push(".caraxes");
    Ok(dir)
}

fn trimmed(value: &str) -> String {
    value.trim().to_string()
}

fn get_key(state: &State<AppState>) -> Result<[u8; 32], String> {
    state
        .key
        .lock()
        .map_err(|_| "internal error".to_string())?
        .ok_or_else(|| "Vault is locked.".to_string())
}

#[tauri::command]
fn vault_exists() -> bool {
    match vault_dir() {
        Ok(mut path) => {
            path.push("vault.hash");
            path.exists()
        }
        Err(_) => false,
    }
}

#[tauri::command]
fn vault_folder_cmd() -> Result<String, String> {
    Ok(vault_dir()?.display().to_string())
}

#[tauri::command]
fn init_vault(password: String, state: State<AppState>) -> Result<(), String> {
    vault_core::check_master_password(&password)?;
    let dir = vault_dir()?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;

    let salt = vault_core::generate_salt();
    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    vault_core::save_salt(&salt, salt_path.to_str().unwrap())?;

    let key = vault_core::derive_key(&password, &salt);
    let vault = vault_core::Vault::new();
    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;

    let hash = vault_core::hash_master_password(&password);
    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    vault_core::save_hash(&hash, hash_path.to_str().unwrap())?;

    *state.key.lock().map_err(|_| "internal error".to_string())? = Some(key);
    Ok(())
}

#[tauri::command]
fn unlock_vault(password: String, state: State<AppState>) -> Result<(), String> {
    let dir = vault_dir()?;
    vault_core::recover_password_change(&dir)?;
    let mut hash_path = dir.clone();
    hash_path.push("vault.hash");
    let stored_hash =
        std::fs::read_to_string(&hash_path).map_err(|_| "No vault found.".to_string())?;
    if !vault_core::verify_master_password(&password, &stored_hash)? {
        return Err("Incorrect master password.".to_string());
    }

    let mut salt_path = dir.clone();
    salt_path.push("vault.salt");
    let salt = vault_core::load_salt(salt_path.to_str().unwrap())?;
    let key = vault_core::derive_key(&password, &salt);

    let mut vault_path = dir.clone();
    vault_path.push("vault.caraxes");
    vault_core::load_vault(&key, vault_path.to_str().unwrap())?;

    *state.key.lock().map_err(|_| "internal error".to_string())? = Some(key);
    Ok(())
}

#[tauri::command]
fn lock_vault(state: State<AppState>) -> Result<(), String> {
    *state.key.lock().map_err(|_| "internal error".to_string())? = None;
    Ok(())
}

#[tauri::command]
fn get_vault_data(
    state: State<AppState>,
) -> Result<(Vec<vault_core::PasswordEntry>, (usize, usize, usize, usize)), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    let stats = vault_core::compute_stats(&vault);
    Ok((
        vault.entries,
        (
            stats.total,
            stats.weak,
            stats.duplicates,
            stats.recently_added,
        ),
    ))
}

#[tauri::command]
fn add_entry(
    site: String,
    username: String,
    entry_password: String,
    state: State<AppState>,
) -> Result<(), String> {
    let site = trimmed(&site);
    let username = trimmed(&username);
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;

    if vault_core::account_taken(&vault, &site, &username, 0) {
        return Err(format!(
            "An entry for '{}' with this username already exists.",
            site
        ));
    }

    vault.entries.push(vault_core::PasswordEntry::new(
        site,
        username,
        entry_password,
    ));
    vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
    Ok(())
}

#[tauri::command]
fn update_entry_full(
    id: u64,
    new_username: String,
    new_password: String,
    state: State<AppState>,
) -> Result<(), String> {
    let new_username = trimmed(&new_username);
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;

    let duplicate = vault.entries.iter().find(|e| e.id == id).filter(|e| {
        !e.username.eq_ignore_ascii_case(&new_username)
            && vault_core::account_taken(&vault, &e.site, &new_username, id)
    });
    if let Some(entry) = duplicate {
        return Err(format!(
            "An entry for '{}' with this username already exists.",
            entry.site
        ));
    }

    match vault.entries.iter_mut().find(|e| e.id == id) {
        Some(entry) => {
            entry.username = new_username;
            entry.password = new_password;
            vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
            Ok(())
        }
        None => Err("Entry not found.".to_string()),
    }
}

#[tauri::command]
fn soft_delete_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::soft_delete_entry(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Entry not found.".to_string())
    }
}

#[tauri::command]
fn restore_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    vault_core::restore_entry(&mut vault, id)?;
    vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
    Ok(())
}

#[tauri::command]
fn permanently_delete_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::permanently_delete_entry(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Entry not found.".to_string())
    }
}

#[tauri::command]
fn toggle_favorite_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::toggle_favorite(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Entry not found.".to_string())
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
fn get_notes(state: State<AppState>) -> Result<Vec<vault_core::NoteEntry>, String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    Ok(vault.notes)
}

#[tauri::command]
fn add_note(
    title: String,
    body: String,
    category: String,
    state: State<AppState>,
) -> Result<(), String> {
    let title = trimmed(&title);
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;

    vault
        .notes
        .push(vault_core::NoteEntry::new(title, body, category));
    vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
    Ok(())
}

#[tauri::command]
fn update_note(
    id: u64,
    title: String,
    body: String,
    category: String,
    state: State<AppState>,
) -> Result<(), String> {
    let title = trimmed(&title);
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;

    match vault.notes.iter_mut().find(|n| n.id == id) {
        Some(note) => {
            note.title = title;
            note.body = body;
            note.category = category;
            note.updated_at = vault_core::now_timestamp();
            vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
            Ok(())
        }
        None => Err("Note not found.".to_string()),
    }
}

#[tauri::command]
fn toggle_note_favorite_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::toggle_note_favorite(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Note not found.".to_string())
    }
}

#[tauri::command]
fn soft_delete_note_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::soft_delete_note(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Note not found.".to_string())
    }
}

#[tauri::command]
fn restore_note_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::restore_note(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Note not found.".to_string())
    }
}

#[tauri::command]
fn permanently_delete_note_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::permanently_delete_note(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Note not found.".to_string())
    }
}

#[tauri::command]
fn change_master_password_cmd(
    old_password: String,
    new_password: String,
    state: State<AppState>,
) -> Result<(), String> {
    let dir = vault_dir()?;
    let new_key = vault_core::change_master_password(&dir, &old_password, &new_password)?;
    *state.key.lock().map_err(|_| "internal error".to_string())? = Some(new_key);
    Ok(())
}

#[tauri::command]
fn get_cards(state: State<AppState>) -> Result<Vec<vault_core::CardEntry>, String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    Ok(vault.cards)
}

#[tauri::command]
fn add_card(
    card_number: String,
    cardholder_name: String,
    expiry: String,
    cvv: String,
    nickname: String,
    issuer: String,
    theme: String,
    state: State<AppState>,
) -> Result<(), String> {
    let card_number = trimmed(&card_number);
    let cardholder_name = trimmed(&cardholder_name);
    let expiry = trimmed(&expiry);
    let cvv = trimmed(&cvv);
    let nickname = trimmed(&nickname);
    let issuer = trimmed(&issuer);
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;

    if vault_core::card_name_taken(&vault, &nickname, 0) {
        return Err(format!("A card named '{}' already exists.", nickname));
    }

    vault.cards.push(vault_core::CardEntry::new(
        card_number,
        cardholder_name,
        expiry,
        cvv,
        nickname,
        issuer,
        theme,
    ));
    vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
    Ok(())
}

#[tauri::command]
fn update_card(
    id: u64,
    card_number: String,
    cardholder_name: String,
    expiry: String,
    cvv: String,
    nickname: String,
    issuer: String,
    theme: String,
    state: State<AppState>,
) -> Result<(), String> {
    let card_number = trimmed(&card_number);
    let cardholder_name = trimmed(&cardholder_name);
    let expiry = trimmed(&expiry);
    let cvv = trimmed(&cvv);
    let nickname = trimmed(&nickname);
    let issuer = trimmed(&issuer);
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;

    let renamed = vault
        .cards
        .iter()
        .any(|c| c.id == id && !c.nickname.eq_ignore_ascii_case(&nickname));
    if renamed && vault_core::card_name_taken(&vault, &nickname, id) {
        return Err(format!("A card named '{}' already exists.", nickname));
    }

    match vault.cards.iter_mut().find(|c| c.id == id) {
        Some(card) => {
            card.card_number = card_number;
            card.cardholder_name = cardholder_name;
            card.expiry = expiry;
            card.cvv = cvv;
            card.nickname = nickname;
            card.issuer = issuer;
            card.theme = theme;
            card.updated_at = vault_core::now_timestamp();
            vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
            Ok(())
        }
        None => Err("Card not found.".to_string()),
    }
}

#[tauri::command]
fn toggle_card_favorite_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::toggle_card_favorite(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Card not found.".to_string())
    }
}

#[tauri::command]
fn soft_delete_card_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::soft_delete_card(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Card not found.".to_string())
    }
}

#[tauri::command]
fn restore_card_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    vault_core::restore_card(&mut vault, id)?;
    vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
    Ok(())
}

#[tauri::command]
fn permanently_delete_card_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::permanently_delete_card(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Card not found.".to_string())
    }
}

#[tauri::command]
fn get_identities(state: State<AppState>) -> Result<Vec<vault_core::IdentityEntry>, String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    Ok(vault.identities)
}

#[tauri::command]
fn add_identity(
    label: String,
    full_name: String,
    field2_label: String,
    field2_value: String,
    field3_label: String,
    field3_value: String,
    field4_label: String,
    field4_value: String,
    state: State<AppState>,
) -> Result<(), String> {
    let label = trimmed(&label);
    let full_name = trimmed(&full_name);
    let field2_value = trimmed(&field2_value);
    let field3_value = trimmed(&field3_value);
    let field4_value = trimmed(&field4_value);
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;

    if vault_core::identity_name_taken(&vault, &label, 0) {
        return Err(format!("An identity named '{}' already exists.", label));
    }

    vault.identities.push(vault_core::IdentityEntry::new(
        label,
        full_name,
        field2_label,
        field2_value,
        field3_label,
        field3_value,
        field4_label,
        field4_value,
    ));
    vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
    Ok(())
}

#[tauri::command]
fn update_identity(
    id: u64,
    label: String,
    full_name: String,
    field2_label: String,
    field2_value: String,
    field3_label: String,
    field3_value: String,
    field4_label: String,
    field4_value: String,
    state: State<AppState>,
) -> Result<(), String> {
    let label = trimmed(&label);
    let full_name = trimmed(&full_name);
    let field2_value = trimmed(&field2_value);
    let field3_value = trimmed(&field3_value);
    let field4_value = trimmed(&field4_value);
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;

    let renamed = vault
        .identities
        .iter()
        .any(|i| i.id == id && !i.label.eq_ignore_ascii_case(&label));
    if renamed && vault_core::identity_name_taken(&vault, &label, id) {
        return Err(format!("An identity named '{}' already exists.", label));
    }

    match vault.identities.iter_mut().find(|i| i.id == id) {
        Some(identity) => {
            identity.label = label;
            identity.full_name = full_name;
            identity.field2_label = field2_label;
            identity.field2_value = field2_value;
            identity.field3_label = field3_label;
            identity.field3_value = field3_value;
            identity.field4_label = field4_label;
            identity.field4_value = field4_value;
            identity.updated_at = vault_core::now_timestamp();
            vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
            Ok(())
        }
        None => Err("Identity not found.".to_string()),
    }
}

#[tauri::command]
fn toggle_identity_favorite_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::toggle_identity_favorite(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Identity not found.".to_string())
    }
}

#[tauri::command]
fn soft_delete_identity_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::soft_delete_identity(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Identity not found.".to_string())
    }
}

#[tauri::command]
fn restore_identity_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    vault_core::restore_identity(&mut vault, id)?;
    vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
    Ok(())
}

#[tauri::command]
fn permanently_delete_identity_cmd(id: u64, state: State<AppState>) -> Result<(), String> {
    let key = get_key(&state)?;
    let mut vault_path = vault_dir()?;
    vault_path.push("vault.caraxes");
    let mut vault = vault_core::load_vault(&key, vault_path.to_str().unwrap())?;
    if vault_core::permanently_delete_identity(&mut vault, id) {
        vault_core::save_vault(&vault, &key, vault_path.to_str().unwrap())?;
        Ok(())
    } else {
        Err("Identity not found.".to_string())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState {
            key: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            vault_exists,
            vault_folder_cmd,
            init_vault,
            unlock_vault,
            lock_vault,
            get_vault_data,
            add_entry,
            update_entry_full,
            soft_delete_cmd,
            restore_cmd,
            permanently_delete_cmd,
            toggle_favorite_cmd,
            generate_password_cmd,
            password_strength_cmd,
            get_notes,
            add_note,
            update_note,
            toggle_note_favorite_cmd,
            soft_delete_note_cmd,
            restore_note_cmd,
            permanently_delete_note_cmd,
            change_master_password_cmd,
            get_cards,
            add_card,
            update_card,
            toggle_card_favorite_cmd,
            soft_delete_card_cmd,
            restore_card_cmd,
            permanently_delete_card_cmd,
            get_identities,
            add_identity,
            update_identity,
            toggle_identity_favorite_cmd,
            soft_delete_identity_cmd,
            restore_identity_cmd,
            permanently_delete_identity_cmd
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
