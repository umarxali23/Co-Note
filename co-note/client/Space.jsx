import { useEffect, useState } from 'react'
import { api } from './api.js'
import Adder from './Adder.jsx'
import Thread from './Thread.jsx'

export default function Space({ onOpen }) {
  const [spaces, setSpaces] = useState([])
  const [active, setActive] = useState()
  const [message, setMessage] = useState('')
  const show = (x) => setMessage(x.message)
  const load = () => api('/spaces').then(setSpaces, show)
  useEffect(() => { load() }, [])
  const add = (path) => (name) => api(path, { name }).then(load, show)
  const remove = (path, what) => confirm(`Delete this ${what} and everything in it?`) &&
    api(path, undefined, 'DELETE').then(() => { setActive(); load() }, show)
  const space = spaces.find((s) => s.threads.some((t) => t.id === active))
  const thread = space?.threads.find((t) => t.id === active)
  return (
    <div className="layout">
      <aside>
        {spaces.map((s) => (
          <div className="thread-list" key={s.id}>
            <div className="row"><b>{s.name}</b><button className="link" onClick={() => remove(`/spaces/${s.id}`, 'course')}>Delete</button></div>
            {s.threads.map((t) => <button key={t.id} className={active === t.id ? 'on' : ''} onClick={() => setActive(t.id)}># {t.name}</button>)}
            <Adder label="+ New thread" onAdd={add(`/spaces/${s.id}/threads`)} />
          </div>
        ))}
        <Adder label="+ New course" onAdd={add('/spaces')} />
        <button onClick={() => setMessage('Invites are not available in this prototype yet')}>Invite</button>
      </aside>
      <main>
        {message && <p className="muted">{message}</p>}
        {thread ? (
          <>
            <div className="row">
              <h2>{space.name} / # {thread.name}</h2>
              <button className="link" onClick={() => remove(`/threads/${thread.id}`, 'thread')}>Delete thread</button>
            </div>
            <Thread key={thread.id} id={thread.id} onOpen={onOpen} />
          </>
        ) : <p className="muted">Type a course name and press Enter, add a thread to it, then select the thread.</p>}
      </main>
    </div>
  )
}
