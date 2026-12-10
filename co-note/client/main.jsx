import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import Auth from './Auth.jsx'
import Home from './Home.jsx'
import { go } from './router.js'

function App() {
  const [name, setName] = useState(localStorage.name)
  const login = (user) => { Object.assign(localStorage, user); setName(user.name) }
  const logout = () => { localStorage.clear(); go('/'); setName() }
  return name ? <Home name={name} onLogout={logout} /> : <Auth onLogin={login} />
}

createRoot(document.getElementById('root')).render(<App />)
