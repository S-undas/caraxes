use clap::{Parser, Subcommand};
use std::io::Write;

#[derive(Parser)]
#[command(name = "caraxes")]
#[command(about = "A local encrypted password vault", long_about = None)]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    Init,
    Add,
    List,
    ListFull,
    Get { site: String },
    Update { site: String },
    Delete { site: String },
}

fn main() -> Result<(), String> {
    let cli = Cli::parse();

    match cli.command {
        Commands::Init => {
            let master_password = rpassword::prompt_password("Set a master password: ")
                .map_err(|e| e.to_string())?;

            let salt = vault_core::generate_salt();
            vault_core::save_salt(&salt, "vault.salt");

            let hash = vault_core::hash_master_password(&master_password);
            std::fs::write("vault.hash", hash).map_err(|e| e.to_string())?;

            let key = vault_core::derive_key(&master_password, &salt);
            let vault = vault_core::Vault::new();
            vault_core::save_vault(&vault, &key, "vault.caraxes");

            println!("Vault created successfully.");
        }

        Commands::Add => {
            let stored_hash = std::fs::read_to_string("vault.hash")
                .map_err(|_| "No vault found. Run 'caraxes init' first.".to_string())?;

            let master_password = rpassword::prompt_password("Master password: ")
                .map_err(|e| e.to_string())?;

            if !vault_core::verify_master_password(&master_password, &stored_hash) {
                println!("Incorrect master password.");
                return Ok(());
            }

            let salt = vault_core::load_salt("vault.salt");
            let key = vault_core::derive_key(&master_password, &salt);
            let mut vault = vault_core::load_vault(&key, "vault.caraxes");

            print!("Site: ");
            std::io::stdout().flush().map_err(|e| e.to_string())?;
            let mut site = String::new();
            std::io::stdin().read_line(&mut site).map_err(|e| e.to_string())?;
            let site = site.trim().to_string();

            print!("Username: ");
            std::io::stdout().flush().map_err(|e| e.to_string())?;
            let mut username = String::new();
            std::io::stdin().read_line(&mut username).map_err(|e| e.to_string())?;
            let username = username.trim().to_string();

            let password = rpassword::prompt_password("Password: ")
                .map_err(|e| e.to_string())?;

            vault.entries.push(vault_core::PasswordEntry::new(site, username, password));
            vault_core::save_vault(&vault, &key, "vault.caraxes");

            println!("Entry added.");
        }

        Commands::List => {
            let stored_hash = std::fs::read_to_string("vault.hash")
                .map_err(|_| "No vault found. Run 'caraxes init' first.".to_string())?;

            let master_password = rpassword::prompt_password("Master password: ")
                .map_err(|e| e.to_string())?;

            if !vault_core::verify_master_password(&master_password, &stored_hash) {
                println!("Incorrect master password.");
                return Ok(());
            }

            let salt = vault_core::load_salt("vault.salt");
            let key = vault_core::derive_key(&master_password, &salt);
            let vault = vault_core::load_vault(&key, "vault.caraxes");

            if vault.entries.is_empty() {
                println!("No entries yet.");
            } else {
                for entry in &vault.entries {
                    println!("{}", entry.site);
                }
            }
        }

        Commands::ListFull => {
            let stored_hash = std::fs::read_to_string("vault.hash")
                .map_err(|_| "No vault found. Run 'caraxes init' first.".to_string())?;

            let master_password = rpassword::prompt_password("Master password: ")
                .map_err(|e| e.to_string())?;

            if !vault_core::verify_master_password(&master_password, &stored_hash) {
                println!("Incorrect master password.");
                return Ok(());
            }

            let salt = vault_core::load_salt("vault.salt");
            let key = vault_core::derive_key(&master_password, &salt);
            let vault = vault_core::load_vault(&key, "vault.caraxes");

            if vault.entries.is_empty() {
                println!("No entries yet.");
            } else {
                for entry in &vault.entries {
                    println!("{}", entry);
                }
            }
        }

        Commands::Get { site } => {
            let stored_hash = std::fs::read_to_string("vault.hash")
                .map_err(|_| "No vault found. Run 'caraxes init' first.".to_string())?;

            let master_password = rpassword::prompt_password("Master password: ")
                .map_err(|e| e.to_string())?;

            if !vault_core::verify_master_password(&master_password, &stored_hash) {
                println!("Incorrect master password.");
                return Ok(());
            }

            let salt = vault_core::load_salt("vault.salt");
            let key = vault_core::derive_key(&master_password, &salt);
            let vault = vault_core::load_vault(&key, "vault.caraxes");

            match vault.entries.iter().find(|e| e.site == site) {
                Some(entry) => println!("{}", entry),
                None => println!("No entry found for site: {}", site),
            }
        }

        Commands::Update { site } => {
            let stored_hash = std::fs::read_to_string("vault.hash")
                .map_err(|_| "No vault found. Run 'caraxes init' first.".to_string())?;

            let master_password = rpassword::prompt_password("Master password: ")
                .map_err(|e| e.to_string())?;

            if !vault_core::verify_master_password(&master_password, &stored_hash) {
                println!("Incorrect master password.");
                return Ok(());
            }

            let salt = vault_core::load_salt("vault.salt");
            let key = vault_core::derive_key(&master_password, &salt);
            let mut vault = vault_core::load_vault(&key, "vault.caraxes");

            match vault.entries.iter_mut().find(|e| e.site == site) {
                Some(entry) => {
                    let new_password = rpassword::prompt_password("New password: ")
                        .map_err(|e| e.to_string())?;
                    entry.password = new_password;
                    vault_core::save_vault(&vault, &key, "vault.caraxes");
                    println!("Password updated for {}.", site);
                }
                None => println!("No entry found for site: {}", site),
            }
        }

        Commands::Delete { site } => {
            let stored_hash = std::fs::read_to_string("vault.hash")
                .map_err(|_| "No vault found. Run 'caraxes init' first.".to_string())?;

            let master_password = rpassword::prompt_password("Master password: ")
                .map_err(|e| e.to_string())?;

            if !vault_core::verify_master_password(&master_password, &stored_hash) {
                println!("Incorrect master password.");
                return Ok(());
            }

            let salt = vault_core::load_salt("vault.salt");
            let key = vault_core::derive_key(&master_password, &salt);
            let mut vault = vault_core::load_vault(&key, "vault.caraxes");

            let original_len = vault.entries.len();
            vault.entries.retain(|e| e.site != site);

            if vault.entries.len() == original_len {
                println!("No entry found for site: {}", site);
            } else {
                vault_core::save_vault(&vault, &key, "vault.caraxes");
                println!("Entry deleted.");
            }
        }
    }
    Ok(())
}