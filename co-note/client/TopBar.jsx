import { useEffect, useState } from 'react'
import { api } from './api.js'
import { go, coursePath, matches } from './router.js'
import { Icon, Avatar, Menu, plural } from './ui.jsx'

export default function TopBar({ app, query, setQuery, inSpace, onLogout }) {
  const [alerts, setAlerts] = useState([])
  const [seen, setSeen] = useState(Number(localStorage.seen) || 0)
  const load = () => api('/notifications').then(setAlerts, app.fail)
  useEffect(() => { load() }, [])
  const read = () => { load(); if (alerts[0]) { localStorage.seen = alerts[0].id; setSeen(alerts[0].id) } }
  const text = query.trim().toLowerCase()
  const courses = app.courses.filter((c) => matches(c, query))
  const notes = (app.notes ?? []).filter((n) => `${n.title} ${n.topic} ${n.body}`.toLowerCase().includes(text)).slice(0, 6)
  const open = (path) => { setQuery(''); go(path) }
  const submit = (e) => {
    e.preventDefault()
    if (inSpace || !text) return
    if (courses[0]) open(coursePath(courses[0].code))
    else if (notes[0]) open('/note/' + notes[0].id)
  }
  return (
    <header className="topbar">
      <button className="logo plain" onClick={() => go('/')}><Icon name="book" /><span>Co-Note</span></button>
      <form className="search" role="search" onSubmit={submit}>
        <Icon name="search" />
        <input type="search" aria-label="Search" placeholder={inSpace ? 'Search your notes...' : 'Search notes, courses, or topics...'} value={query} onChange={(e) => setQuery(e.target.value)} />
        {!inSpace && text && (
          <div className="results">
            <h4>Courses</h4>
            {courses.map((c) => (
              <div className="wsrow" key={c.id}>
                <button type="button" className="plain t" onClick={() => open(coursePath(c.code))}><b>{c.title}</b><span className="muted small">c/{c.code} · {plural(c.members, 'member')}</span></button>
                {!c.owner && <button type="button" className={c.joined ? 'btn joined' : 'btn btn-violet'} onClick={() => app.toggleJoin(c)}>{c.joined ? 'Joined' : 'Join'}</button>}
              </div>
            ))}
            {!courses.length && <button type="button" className="btn btn-ghost btn-block" onClick={() => { setQuery(''); app.open({ type: 'course' }) }}>Create a course</button>}
            <h4>Notes</h4>
            {notes.map((n) => <div className="wsrow" key={n.id}><button type="button" className="plain t" onClick={() => open('/note/' + n.id)}><b>{n.title}</b><span className="muted small">c/{n.course} · {n.topic}</span></button></div>)}
            {!notes.length && <p className="muted small">No notes found.</p>}
          </div>
        )}
      </form>
      <div className="top-right">
        <Menu label="Notifications" wide onOpen={read} button={<><Icon name="bell" />{alerts[0]?.id > seen && <span className="dot" />}</>}>
          <div className="nh">Notifications</div>
          {alerts.map((a) => <button className="ni" key={a.id} onClick={() => go('/note/' + a.note_id)}>u/{a.author} {a.reply ? 'replied to you on' : 'commented on'} “{a.title}”</button>)}
          {!alerts.length && <p className="muted small">Nothing new yet.</p>}
        </Menu>
        <Menu label="Account menu" className="acct" button={<><Avatar /><Icon name="down" /></>}>
          <button disabled><Icon name="user" />u/{app.name}</button>
          <button onClick={() => go('/space')}><Icon name="layers" />My Space</button>
          <div className="sep" />
          <button className="danger" onClick={onLogout}><Icon name="logout" />Log out</button>
        </Menu>
      </div>
    </header>
  )
}
