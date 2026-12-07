use clap::{Parser, Subcommand};
use std::io::Write;
use std::time::{Duration, Instant};

#[cfg(windows)]
mod install;

/// How long a session stays unlocked without a command
const IDLE_LIMIT: Duration = Duration::from_secs(5 * 60);

const SESSION_HELP: &str = "Commands:
  add            Add a password
  list           List the sites in the vault
  list-full      List every entry, passwords included
  get <site>     Show the entries for a site
  update <site>  Change a password
  delete <site>  Delete an entry permanently
  help           Show this list
  exit           Leave the session";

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

fn site_entries<'a>(
    vault: &'a vault_core::Vault,
    site: &str,
) -> Vec<&'a vault_core::PasswordEntry> {
    vault
        .entries
        .iter()
        .filter(|e| !e.is_deleted && e.site.eq_ignore_ascii_case(site))
        .collect()
}

/// Returns the id of the entry for `site`, asking which one if there are several.
fn pick_entry(vault: &vault_core::Vault, site: &str) -> Result<Option<u64>, String> {
    let matches = site_entries(vault, site);
    match matches.as_slice() {
        [] => {
            println!("No entry found for site: {}", site);
            Ok(None)
        }
        [entry] => Ok(Some(entry.id)),
        _ => {
            for (index, entry) in matches.iter().enumerate() {
                println!("{}. {}", index + 1, entry.username);
            }
            print!("Which account? Enter a number: ");
            std::io::stdout().flush().map_err(|e| e.to_string())?;
            let mut choice = String::new();
            std::io::stdin().read_line(&mut choice).map_err(|e| e.to_string())?;

            let picked = choice
                .trim()
                .parse::<usize>()
                .ok()
                .and_then(|number| number.checked_sub(1))
                .and_then(|index| matches.get(index));
            if picked.is_none() {
                println!("Nothing changed.");
            }
            Ok(picked.map(|entry| entry.id))
        }
    }
}

/// CLI definition
#[derive(Parser)]
#[command(name = "caraxes")]
#[command(about = "A local encrypted password vault", long_about = None)]
#[command(after_help = "Run without a command to enter the master password once and type several commands.")]
struct Cli {
    #[command(subcommand)]
    command: Option<Commands>,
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
    /// Show the entries for a site: get <site>
    Get {
        /// Site name
        site: String,
    },
    /// Change a password: update <site>
    Update {
        /// Site name
        site: String,
    },
    /// Delete an entry permanently: delete <site>
    Delete {
        /// Site name
        site: String,
    },
    /// Make the 'caraxes' command work in any terminal
    #[cfg(windows)]
    Install,
    /// Remove the 'caraxes' command
    #[cfg(windows)]
    Uninstall,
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
        None => session(),
        Some(Commands::Init) => init(),
        #[cfg(windows)]
        Some(Commands::Install) => install::install(),
        #[cfg(windows)]
        Some(Commands::Uninstall) => install::uninstall(),
        Some(command) => match unlock()? {
            Some((key, _)) => run_vault_command(command, &key),
            None => Ok(()),
        },
    }
}

fn init() -> Result<(), String> {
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
    Ok(())
}

/// Asks for the master password. Returns the vault key and the hash it was
/// checked against, or None if the password is wrong.
fn unlock() -> Result<Option<([u8; 32], String)>, String> {
    let stored_hash = std::fs::read_to_string(hash_path())
        .map_err(|_| "No vault found. Run 'caraxes init' first.".to_string())?;

    let master_password = rpassword::prompt_password("Master password: ")
        .map_err(|e| e.to_string())?;

    if !vault_core::verify_master_password(&master_password, &stored_hash)? {
        println!("Incorrect master password.");
        return Ok(None);
    }

    let salt = vault_core::load_salt(salt_path().to_str().unwrap())?;
    let key = vault_core::derive_key(&master_password, &salt);
    Ok(Some((key, stored_hash)))
}

/// Unlocks once, then runs commands until 'exit'.
fn session() -> Result<(), String> {
    let mut unlocked = unlock()?;
    if unlocked.is_none() {
        return Ok(());
    }
    let mut last_used = Instant::now();
    println!("Vault unlocked. Type 'help' for commands, 'exit' to leave.");

    loop {
        print!("caraxes> ");
        std::io::stdout().flush().map_err(|e| e.to_string())?;
        let mut line = String::new();
        if std::io::stdin().read_line(&mut line).map_err(|e| e.to_string())? == 0 {
            break;
        }

        // Everything after the command is the site name, which may contain spaces
        let line = line.trim();
        let words = match line.split_once(' ') {
            Some((command, site)) => vec![command, site.trim().trim_matches('"')],
            None => vec![line],
        };
        match words[0] {
            "" => continue,
            "exit" | "quit" => break,
            "help" | "-h" | "--help" => {
                println!("{}", SESSION_HELP);
                continue;
            }
            _ => {}
        }

        let command = match Cli::try_parse_from(std::iter::once("caraxes").chain(words)) {
            Ok(Cli { command: Some(command) }) => command,
            Ok(_) => continue,
            Err(e) => {
                e.print().map_err(|e| e.to_string())?;
                continue;
            }
        };

        // Lock again after being idle, or if the master password was changed elsewhere
        let expired = unlocked.as_ref().is_some_and(|(_, hash)| {
            last_used.elapsed() >= IDLE_LIMIT
                || std::fs::read_to_string(hash_path()).ok().as_ref() != Some(hash)
        });
        if expired {
            unlocked = None;
            println!("Session locked.");
        }
        if unlocked.is_none() {
            match unlock() {
                Ok(result) => unlocked = result,
                Err(e) => eprintln!("Error: {}", e),
            }
        }

        if let Some((key, _)) = &unlocked {
            if let Err(e) = run_vault_command(command, key) {
                eprintln!("Error: {}", e);
            }
            last_used = Instant::now();
        }
    }
    Ok(())
}

/// Runs a command that needs the unlocked vault.
fn run_vault_command(command: Commands, key: &[u8; 32]) -> Result<(), String> {
    let mut vault = vault_core::load_vault(key, vault_path().to_str().unwrap())?;

    match command {
        Commands::Add => {
            print!("Site: ");
            std::io::stdout().flush().map_err(|e| e.to_string())?;
            let mut site = String::new();
            std::io::stdin().read_line(&mut site).map_err(|e| e.to_string())?;
            let site = site.trim().to_string();
            if site.is_empty() {
                println!("Site is required.");
                return Ok(());
            }

            print!("Username: ");
            std::io::stdout().flush().map_err(|e| e.to_string())?;
            let mut username = String::new();
            std::io::stdin().read_line(&mut username).map_err(|e| e.to_string())?;
            let username = username.trim().to_string();
            if username.is_empty() {
                println!("Username is required.");
                return Ok(());
            }

            if vault_core::account_taken(&vault, &site, &username, 0) {
                println!("An entry for {} with this username already exists.", site);
                return Ok(());
            }

            let password = rpassword::prompt_password("Password: ")
                .map_err(|e| e.to_string())?;
            if password.trim().is_empty() {
                println!("Password is required.");
                return Ok(());
            }

            vault.entries.push(vault_core::PasswordEntry::new(site, username, password));
            vault_core::save_vault(&vault, key, vault_path().to_str().unwrap())?;

            println!("Entry added.");
        }

        Commands::List => {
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
            let matches = site_entries(&vault, &site);
            if matches.is_empty() {
                println!("No entry found for site: {}", site);
            } else {
                for entry in matches {
                    println!("{}", entry);
                }
            }
        }

        Commands::Update { site } => {
            if let Some(id) = pick_entry(&vault, &site)? {
                let new_password = rpassword::prompt_password("New password: ")
                    .map_err(|e| e.to_string())?;
                if new_password.trim().is_empty() {
                    println!("Password is required. Nothing changed.");
                    return Ok(());
                }
                if let Some(entry) = vault.entries.iter_mut().find(|e| e.id == id) {
                    entry.password = new_password;
                }
                vault_core::save_vault(&vault, key, vault_path().to_str().unwrap())?;
                println!("Password updated for {}.", site);
            }
        }

        Commands::Delete { site } => {
            if let Some(id) = pick_entry(&vault, &site)? {
                vault_core::permanently_delete_entry(&mut vault, id);
                vault_core::save_vault(&vault, key, vault_path().to_str().unwrap())?;
                println!("Entry deleted.");
            }
        }

        _ => println!("Type 'exit' first, then run that command."),
    }
    Ok(())
}
