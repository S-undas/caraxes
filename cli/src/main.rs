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
    Get { site: String },
    Delete { site: String },
}

fn main() {
    let cli = Cli::parse();

    match cli.command {
        Commands::Init => {
            let master_password = rpassword::prompt_password("Set a master password: ").unwrap();
           
            let salt = vault_core::generate_salt();
            vault_core::save_salt(&salt, "vault.salt");

            let hash = vault_core::hash_master_password(&master_password);
            std::fs::write("vault.hash", hash).unwrap();

            let key = vault_core::derive_key(&master_password, &salt);
            let vault = vault_core::Vault::new();
            vault_core::save_vault(&vault, &key, "vault.caraxes");

            println!("Vault created successfully.");
        }

        Commands::Add => {
            let master_password = rpassword::prompt_password("Master password: ").unwrap();

            let stored_hash = std::fs::read_to_string("vault.hash").unwrap();
            if !vault_core::verify_master_password(&master_password, &stored_hash) {
                println!("Incorrect master password.");
                return;
            }

            let salt = vault_core::load_salt("vault.salt");
            let key = vault_core::derive_key(&master_password, &salt);
            let mut vault = vault_core::load_vault(&key, "vault.caraxes");

            print!("Site: ");
            std::io::stdout().flush().unwrap();
            let mut site = String::new();
            std::io::stdin().read_line(&mut site).unwrap();
            let site = site.trim().to_string();

            print!("Username: ");
            std::io::stdout().flush().unwrap();
            let mut username = String::new();
            std::io::stdin().read_line(&mut username).unwrap();
            let username = username.trim().to_string();

            let password = rpassword::prompt_password("Password: ").unwrap();

            vault.entries.push(vault_core::PasswordEntry::new(site, username, password));
            vault_core::save_vault(&vault, &key, "vault.caraxes");

            println!("Entry added.");
        }

        Commands::List => {
            let master_password = rpassword::prompt_password("Master password: ").unwrap();

            let stored_hash = std::fs::read_to_string("vault.hash").unwrap();
            if !vault_core::verify_master_password(&master_password, &stored_hash) {
                println!("Incorrect master password.");
                return;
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

        Commands::Get { site } => {
            let master_password = rpassword::prompt_password("Master password: ").unwrap();

            let stored_hash = std::fs::read_to_string("vault.hash").unwrap();
            if !vault_core::verify_master_password(&master_password, &stored_hash) {
                println!("Incorrect master password.");
                return;
            }

            let salt = vault_core::load_salt("vault.salt");
            let key = vault_core::derive_key(&master_password, &salt);
            let vault = vault_core::load_vault(&key, "vault.caraxes");

            match vault.entries.iter().find(|e| e.site == site) {
                Some(entry) => println!("{}", entry),
                None => println!("No entry found for site: {}", site),
            }
        }

        Commands::Delete { site } => {
            let master_password = rpassword::prompt_password("Master password: ").unwrap();

            let stored_hash = std::fs::read_to_string("vault.hash").unwrap();
            if !vault_core::verify_master_password(&master_password, &stored_hash) {
                println!("Incorrect master password.");
                return;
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
}