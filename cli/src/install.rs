use std::io::ErrorKind;
use std::path::{Path, PathBuf};
use windows_sys::Win32::UI::WindowsAndMessaging::{
    SendMessageTimeoutW, HWND_BROADCAST, SMTO_ABORTIFHUNG, WM_SETTINGCHANGE,
};
use winreg::enums::{HKEY_CURRENT_USER, KEY_READ, KEY_WRITE, REG_EXPAND_SZ};
use winreg::{RegKey, RegValue};

fn install_dir() -> Result<PathBuf, String> {
    let mut dir = dirs::data_local_dir().ok_or("Could not find the AppData folder.")?;
    dir.push("Programs");
    dir.push("Caraxes CLI");
    Ok(dir)
}

fn same_file(a: &Path, b: &Path) -> bool {
    matches!((a.canonicalize(), b.canonicalize()), (Ok(a), Ok(b)) if a == b)
}

/// Copies this program to its own folder as `caraxes.exe` and adds the folder
/// to the user's PATH.
pub fn install() -> Result<(), String> {
    let dir = install_dir()?;
    let target = dir.join("caraxes.exe");
    let current = std::env::current_exe().map_err(|e| e.to_string())?;

    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    if !same_file(&current, &target) {
        std::fs::copy(&current, &target).map_err(|e| {
            format!(
                "Could not copy to {}. Close any open session and try again. ({})",
                target.display(),
                e
            )
        })?;
    }
    update_user_path(&dir.to_string_lossy(), true)?;

    println!("Installed to {}", dir.display());
    println!("Open a new terminal and type 'caraxes'.");
    Ok(())
}

pub fn uninstall() -> Result<(), String> {
    let dir = install_dir()?;
    let target = dir.join("caraxes.exe");
    let current = std::env::current_exe().map_err(|e| e.to_string())?;

    update_user_path(&dir.to_string_lossy(), false)?;

    // A running program cannot delete its own file
    if same_file(&current, &target) {
        println!(
            "Removed from PATH. To finish, delete this folder: {}",
            dir.display()
        );
        return Ok(());
    }
    if target.exists() {
        std::fs::remove_file(&target).map_err(|e| e.to_string())?;
        // Only succeeds if the folder is empty
        let _ = std::fs::remove_dir(&dir);
    }

    println!("The 'caraxes' command has been removed. The vault was not touched.");
    Ok(())
}

/// Adds `dir` to the user's PATH, or removes it.
fn update_user_path(dir: &str, add: bool) -> Result<(), String> {
    let environment = RegKey::predef(HKEY_CURRENT_USER)
        .open_subkey_with_flags("Environment", KEY_READ | KEY_WRITE)
        .map_err(|e| e.to_string())?;

    // The value keeps its type, so entries such as %USERPROFILE% still expand
    let (path, vtype) = match environment.get_raw_value("Path") {
        Ok(raw) => {
            let path: String = environment.get_value("Path").map_err(|e| e.to_string())?;
            (path, raw.vtype)
        }
        Err(e) if e.kind() == ErrorKind::NotFound => (String::new(), REG_EXPAND_SZ),
        Err(e) => return Err(e.to_string()),
    };

    let mut entries: Vec<&str> = path
        .split(';')
        .filter(|e| !e.is_empty() && !e.trim_end_matches('\\').eq_ignore_ascii_case(dir))
        .collect();
    if add {
        entries.push(dir);
    }

    let bytes = entries
        .join(";")
        .encode_utf16()
        .chain(Some(0))
        .flat_map(u16::to_le_bytes)
        .collect();
    environment
        .set_raw_value("Path", &RegValue { bytes, vtype })
        .map_err(|e| e.to_string())?;

    notify_environment_changed();
    Ok(())
}

/// Tells Windows the environment changed, so new terminals see the new PATH.
fn notify_environment_changed() {
    let name: Vec<u16> = "Environment\0".encode_utf16().collect();
    // SAFETY: `name` is null terminated and outlives the call
    unsafe {
        SendMessageTimeoutW(
            HWND_BROADCAST,
            WM_SETTINGCHANGE,
            0,
            name.as_ptr() as isize,
            SMTO_ABORTIFHUNG,
            5000,
            std::ptr::null_mut(),
        );
    }
}
