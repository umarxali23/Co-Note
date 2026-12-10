import { useEffect, useState } from 'react'
import { api, fields } from './api.js'

export default function SaveTo({ note }) {
  const [spaces, setSpaces] = useState()
  const [message, setMessage] = useState('')
  const show = (x) => setMessage(x.message)
  useEffect(() => { api('/spaces').then(setSpaces, show) }, [])
  const save = (e) => api(`/threads/${fields(e).thread}/save`, { note }).then(() => setMessage('Saved to My Space'), show)
  if (!spaces) return <p className="muted">{message || 'Loading…'}</p>
  if (!spaces.some((s) => s.threads.length)) return <p className="muted">Create a course and a thread in My Space first.</p>
  return (
    <form className="comments" onSubmit={save}>
      <select name="thread">
        {spaces.map((s) => (
          <optgroup key={s.id} label={s.name}>{s.threads.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>
        ))}
      </select>
      <div><button className="main">Save</button></div>
      {message && <p className="muted">{message}</p>}
    </form>
  )
}
