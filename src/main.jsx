import React, {createContext, useContext, useState, useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import Hangman from './Hangman'
import './style.css'

export const Session = createContext(null)

function SessionProvider({children}) {
  const [username, setUsername] = useState(() => localStorage.getItem('hangman.user')?.trim() || '')
  function login(name) {
    if (!name.trim()) return
    localStorage.setItem('hangman.user', name.trim())
    setUsername(name.trim())
  }
  function logout() {
    localStorage.removeItem('hangman.user')
    setUsername('')
  }
  return <Session.Provider value={{username, loggedIn: !!username, login, logout}}>
    {children}
  </Session.Provider>
}

function App() {
  const {loggedIn, login} = useContext(Session)
  const [name, setName] = useState('')
  useEffect(() => {
    function route() {
      history.replaceState(null, '', loggedIn ? '#/game' : '#/login')
    }
    route()
    window.addEventListener('hashchange', route)
    return () => window.removeEventListener('hashchange', route)
  }, [loggedIn])

  if (loggedIn) return <Hangman/>
  return <main className="login">
    <form className="paper" onSubmit={e => {
      e.preventDefault()
      login(name)
      setName('')
    }}>
      <div className="tag">THE WORD GAME</div>
      <h1 aria-label="Hangman">{[...'HANGMAN'].map((letter,i) =>
        <span key={i}>{letter}</span>)}</h1>
      <p>Guess the word before six wrong guesses.</p>
      <label htmlFor="player">Username</label>
      <input id="player" autoFocus required maxLength={32} placeholder="Enter your name"
        value={name} onChange={e => setName(e.target.value)}/>
      <button disabled={!name.trim()}>Login <span aria-hidden="true">→</span></button>
    </form>
  </main>
}

createRoot(document.getElementById('root')).render(<SessionProvider><App/></SessionProvider>)
