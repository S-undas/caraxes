import { useState, useEffect } from 'react'
import { invoke } from '@tauri-apps/api/core'
import './App.css'

function App() {
  const [vaultExists, setVaultExists] = useState(null)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [entries, setEntries] = useState(null)

  useEffect(() => {
    invoke('vault_exists').then(setVaultExists)
  }, [])

  async function handleCreate() {
    setError('')
    try {
      await invoke('init_vault', { password })
      setVaultExists(true)
      setPassword('')
    } catch (err) {
      setError(err)
    }
  }

  async function handleUnlock() {
    setError('')
    try {
      const result = await invoke('unlock_vault', { password })
      setEntries(result)
    } catch (err) {
      setError(err)
    }
  }

  // State 1: still checking on startup
  if (vaultExists === null) {
    return <p>Checking for vault...</p>
  }

  // State 2: unlocked, show real data
  if (entries) {
    return (
      <div>
        <h1>Vault Unlocked</h1>
        <ul>
          {entries.map((entry, i) => (
            <li key={i}>{entry.site} — {entry.username}</li>
          ))}
        </ul>
      </div>
    )
  }

  // State 3: no vault yet, show create screen
  if (!vaultExists) {
    return (
      <div>
        <h1>Welcome to Caraxes</h1>
        <p>Set a master password to create your vault.</p>
        <input
          type="password"
          placeholder="Set master password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button onClick={handleCreate}>Create Vault</button>
        {error && <p style={{ color: 'red' }}>{error}</p>}
      </div>
    )
  }

  // State 4: vault exists, locked, show unlock screen
  return (
    <div>
      <h1>Caraxes</h1>
      <input
        type="password"
        placeholder="Master password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={handleUnlock}>Unlock</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  )
}

export default App