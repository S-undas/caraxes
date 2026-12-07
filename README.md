# Caraxes

![Caraxes](docs/banner.jpg)

A local, encrypted password manager for Windows. The vault is a single encrypted file stored on the local computer. There is no account, no server and no sync.

Caraxes keeps:

- Passwords, with a generator and a strength meter
- Secure notes
- Payment cards
- Identities (name, email, phone and similar details)
- A trash for deleted items, plus favorites

## Download

Get the latest files from the [Releases](https://github.com/S-undas/caraxes/releases) page.

This version is built for Windows 10 and 11 (64-bit). There are no Mac or Linux downloads yet.

| File | What it is |
| --- | --- |
| `Caraxes_<version>_x64-setup.exe` | The desktop app. Run it to install. |
| `caraxes-cli.exe` | Optional command-line tool for passwords. See [Command line](#command-line). |

The installer is not code-signed, so Windows SmartScreen may show a warning. Choose **More info**, then **Run anyway**.

The app and the command-line tool work on their own. On the same computer, they share one vault and master password.

## Vault and backups

The vault is stored in the `.caraxes` folder inside the user folder, for example `C:\Users\name\.caraxes`. Settings shows the exact path and has a button to copy it.

To back up, copy `vault.caraxes`, `vault.salt` and `vault.hash` somewhere safe. All three are required. To restore or move to another computer, put them back in `.caraxes` while Caraxes is closed.

**A lost master password cannot be recovered.** There is no reset option, and without the password the vault cannot be opened.

## Command line

An optional tool that only handles passwords. Notes, cards and identities stay in the vault untouched and are available in the app.

Run this once, from the folder that holds the download:

```
.\caraxes-cli.exe install
```

After that, `caraxes` works in any new terminal, from any folder. Create a vault with `caraxes init`, unless the app already made one.

Commands can be run one at a time, such as `caraxes list`. Or run `caraxes` on its own to enter the master password once, then type commands until `exit`:

```
add                  add a password
list                 list site names
list-full            list everything, passwords included
get <site>           show the entries for a site
update <site>        change a password
delete <site>        delete an entry for good
```

`caraxes uninstall` removes the command and leaves the vault as it is.

## Security

- The master password is turned into an encryption key with Argon2.
- The vault is encrypted with AES-256-GCM.
- The vault locks after a period of inactivity, which can be changed in Settings.

Limitations:

- This is a personal project and has not had an independent security audit.
- A copied password stays on the clipboard until something else is copied.
- Someone who can already run programs on the computer, or who knows the master password, can read the vault.

## Build from source

Requires Rust, Node.js and the Tauri CLI (`cargo install tauri-cli`).

```
cd frontend
npm install
cd ..
cargo tauri dev                  run the app
cargo tauri build                build the installer
cargo build --release --bin caraxes   build the command-line tool
```

The project is three Rust crates (`vault-core`, `src-tauri`, `cli`) and a React front end in `frontend`.

## Notes

Caraxes is an independent personal project and is not affiliated with or endorsed by any film or TV production. The banner artwork was created with image-generation tools. Website logos shown in the app belong to their respective owners.

## License

[MIT](LICENSE)
