import { useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import './App.css'

function App() {
  const [name, setName] = useState('')
  const [greeting, setGreeting] = useState('')

  async function handleGreet() {
    const result = await invoke('greet', { name })
    setGreeting(result)
  }

  return (
    <div>
      <h1>Caraxes</h1>
      <input
        type="text"
        placeholder="Enter a name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button onClick={handleGreet}>Greet</button>
      <p>{greeting}</p>
    </div>
  )
}

export default App