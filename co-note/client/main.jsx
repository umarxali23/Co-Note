import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import Auth from './Auth.jsx'
import Feed from './Feed.jsx'
import Space from './Space.jsx'

function App() {
  const [name, setName] = useState(localStorage.name)
  const [page, setPage] = useState('feed')
  const [focus, setFocus] = useState()
  const go = (to, note) => { setFocus(note); setPage(to) }
  const tab = (to, label) => <button className={page === to ? 'on' : ''} onClick={() => go(to)}>{label}</button>
  const login = (user) => { Object.assign(localStorage, user); setName(user.name) }
  const logout = () => { localStorage.clear(); setName() }
  if (!name) return <Auth onLogin={login} />
  return (
    <>
      <header><b>Co-Note</b><nav className="row">{tab('feed', 'Feed')}{tab('space', 'My Space')}</nav><span>{name} <button onClick={logout}>Log out</button></span></header>
      {page === 'feed' ? <Feed key={focus} focus={focus} onClear={() => setFocus()} /> : <Space onOpen={(note) => go('feed', note)} />}
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
