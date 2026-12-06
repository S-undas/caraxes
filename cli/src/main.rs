use clap::{Parser, Subcommand};
use std::io::Write;

/// Returns the vault root directory (`~/.caraxes`), creating it if needed.
/// Ensures all vault paths are resolved from a consistent location.
fn vault_dir() -> std::path::PathBuf {
    let mut dir = dirs::home_dir().expect("could not find home directory");
    dir.push(".caraxes");
    std::fs::create_dir_all(&dir).expect("could not create vault directory");
    dir
}

fn vault_path() -> std::path::PathBuf {
    let mut path = vault_dir();
    path.push("vault.caraxes");
    path
}

fn salt_path() -> std::path::PathBuf {
    let mut path = vault_dir();
    path.push("vault.salt");
    path
}

fn hash_path() -> std::path::PathBuf {
    let mut path = vault_dir();
    path.push("vault.hash");
    path
}

/// CLI definition
#[derive(Parser)]
#[command(name = "caraxes")]
#[command(about = "A local encrypted password vault", long_about = None)]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

/// All supported subcommands
#[derive(Subcommand)]
enum Commands {
    /// Create a new vault
    Init,
    /// Add a password
    Add,
    /// List the sites in the vault
    List,
    /// List every entry, passwords included
    ListFull,
    /// Show one entry
    Get {
        /// Site name
        site: String,
    },
    /// Change the password of an entry
    Update {
        /// Site name
        site: String,
    },
    /// Delete an entry permanently
    Delete {
        /// Site name
        site: String,
    },
}

fn main() {
    if let Err(e) = run() {
        eprintln!("Error: {}", e);
        std::process::exit(1);
    }
}

fn run() -> Result<(), String> {
    let cli = Cli::parse();
    vault_core::recover_password_change(&vault_dir())?;

    match cli.command {
        Commands::Init => {
            if hash_path().exists() {
                return Err(format!("A vault already exists in {}.", vault_dir().display()));
            }

            let master_password = rpassword::prompt_password("Set a master password: ")
                .map_err(|e| e.to_string())?;
            let confirm = rpassword::prompt_password("Confirm master password: ")
                .map_err(|e| e.to_string())?;

            if master_password != confirm {
                println!("Passwords do not match.");
                return Ok(());
            }

            vault_core::check_master_password(&master_password)?;

            let salt = vault_core::generate_salt();
            vault_core::save_salt(&salt, salt_path().to_str().unwrap())?;

            let key = vault_core::derive_key(&master_password, &salt);
            let vault = vault_core::Vault::new();
            vault_core::save_vault(&vault, &key, vault_path().to_str().unwrap())?;

            let hash = vault_core::hash_master_password(&master_password);
            vault_core::save_hash(&hash, hash_path().to_str().unwrap())?;

            println!("Vault created successfully.");
        }

        Commands::Add => {
            let stored_hash = std::fs::read_to_string(hash_path())
                .map_err(|_| "No vault found. Run 'init' first.".to_string())?;

            let master_password = rpassword::prompt_password("Master password: ")
                .map_err(|e| e.to_string())?;

            if !vault_core::verify_master_password(&master_password, &stored_hash)? {
                println!("Incorrect master password.");
                return Ok(());
            }

            let salt = vault_core::load_salt(salt_path().to_str().unwrap())?;
            let key = vault_core::derive_key(&master_password, &salt);
            let mut vault = vault_core::load_vault(&key, vault_path().to_str().unwrap())?;

            print!("Site: ");
            std::io::stdout().flush().map_err(|e| e.to_string())?;
            let mut site = String::new();
            std::io::stdin().read_line(&mut site).map_err(|e| e.to_string())?;
            let site = site.trim().to_string();

            if vault_core::site_taken(&vault, &site, 0) {
                println!("An entry for {} already exists.", site);
                return Ok(());
            }

            print!("Username: ");
            std::io::stdout().flush().map_err(|e| e.to_string())?;
            let mut username = String::new();
            std::io::stdin().read_line(&mut username).map_err(|e| e.to_string())?;
            let username = username.trim().to_string();

            let password = rpassword::prompt_password("Password: ")
                .map_err(|e| e.to_string())?;

            vault.entries.push(vault_core::PasswordEntry::new(site, username, password));
            vault_core::save_vault(&vault, &key, vault_path().to_str().unwrap())?;

            println!("Entry added.");
        }

        Commands::List => {
            let stored_hash = std::fs::read_to_string(hash_path())
                .map_err(|_| "No vault found. Run 'init' first.".to_string())?;

            let master_password = rpassword::prompt_password("Master password: ")
                .map_err(|e| e.to_string())?;

            if !vault_core::verify_master_password(&master_password, &stored_hash)? {
                println!("Incorrect master password.");
                return Ok(());
            }

            let salt = vault_core::load_salt(salt_path().to_str().unwrap())?;
            let key = vault_core::derive_key(&master_password, &salt);
            let vault = vault_core::load_vault(&key, vault_path().to_str().unwrap())?;

            let active: Vec<_> = vault.entries.iter().filter(|e| !e.is_deleted).collect();
            if active.is_empty() {
                println!("No entries yet.");
            } else {
                for entry in active {
                    println!("{}", entry.site);
                }
            }
        }

        Commands::ListFull => {
            let stored_hash = std::fs::read_to_string(hash_path())
                .map_err(|_| "No vault found. Run 'init' first.".to_string())?;

            let master_password = rpassword::prompt_password("Master password: ")
                .map_err(|e| e.to_string())?;

            if !vault_core::verify_master_password(&master_password, &stored_hash)? {
                println!("Incorrect master password.");
                return Ok(());
            }

            let salt = vault_core::load_salt(salt_path().to_str().unwrap())?;
            let key = vault_core::derive_key(&master_password, &salt);
            let vault = vault_core::load_vault(&key, vault_path().to_str().unwrap())?;

            let active: Vec<_> = vault.entries.iter().filter(|e| !e.is_deleted).collect();
            if active.is_empty() {
                println!("No entries yet.");
            } else {
                for entry in active {
                    println!("{}", entry);
                }
            }
        }

        Commands::Get { site } => {
            let stored_hash = std::fs::read_to_string(hash_path())
                .map_err(|_| "No vault found. Run 'init' first.".to_string())?;

            let master_password = rpassword::prompt_password("Master password: ")
                .map_err(|e| e.to_string())?;

            if !vault_core::verify_master_password(&master_password, &stored_hash)? {
                println!("Incorrect master password.");
                return Ok(());
            }

            let salt = vault_core::load_salt(salt_path().to_str().unwrap())?;
            let key = vault_core::derive_key(&master_password, &salt);
            let vault = vault_core::load_vault(&key, vault_path().to_str().unwrap())?;

            match vault.entries.iter().find(|e| !e.is_deleted && e.site == site) {
                Some(entry) => println!("{}", entry),
                None => println!("No entry found for site: {}", site),
            }
        }

        Commands::Update { site } => {
            let stored_hash = std::fs::read_to_string(hash_path())
                .map_err(|_| "No vault found. Run 'init' first.".to_string())?;

            let master_password = rpassword::prompt_password("Master password: ")
                .map_err(|e| e.to_string())?;

            if !vault_core::verify_master_password(&master_password, &stored_hash)? {
                println!("Incorrect master password.");
                return Ok(());
            }

            let salt = vault_core::load_salt(salt_path().to_str().unwrap())?;
            let key = vault_core::derive_key(&master_password, &salt);
            let mut vault = vault_core::load_vault(&key, vault_path().to_str().unwrap())?;

            match vault.entries.iter_mut().find(|e| !e.is_deleted && e.site == site) {
                Some(entry) => {
                    let new_password = rpassword::prompt_password("New password: ")
                        .map_err(|e| e.to_string())?;
                    entry.password = new_password;
                    vault_core::save_vault(&vault, &key, vault_path().to_str().unwrap())?;
                    println!("Password updated for {}.", site);
                }
                None => println!("No entry found for site: {}", site),
            }
        }

        Commands::Delete { site } => {
            let stored_hash = std::fs::read_to_string(hash_path())
                .map_err(|_| "No vault found. Run 'init' first.".to_string())?;

            let master_password = rpassword::prompt_password("Master password: ")
                .map_err(|e| e.to_string())?;

            if !vault_core::verify_master_password(&master_password, &stored_hash)? {
                println!("Incorrect master password.");
                return Ok(());
            }

            let salt = vault_core::load_salt(salt_path().to_str().unwrap())?;
            let key = vault_core::derive_key(&master_password, &salt);
            let mut vault = vault_core::load_vault(&key, vault_path().to_str().unwrap())?;

            let original_len = vault.entries.len();
            vault.entries.retain(|e| e.is_deleted || e.site != site);

            if vault.entries.len() == original_len {
                println!("No entry found for site: {}", site);
            } else {
                vault_core::save_vault(&vault, &key, vault_path().to_str().unwrap())?;
                println!("Entry deleted.");
            }
        }
    }
    Ok(())
}