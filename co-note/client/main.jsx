import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import Auth from './Auth.jsx'
import Feed from './Feed.jsx'

function App() {
  const [name, setName] = useState(localStorage.name)
  const login = (user) => { Object.assign(localStorage, user); setName(user.name) }
  const logout = () => { localStorage.clear(); setName() }
  if (!name) return <Auth onLogin={login} />
  return (
    <>
      <header><b>Co-Note</b><span>{name} <button onClick={logout}>Log out</button></span></header>
      <Feed />
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
