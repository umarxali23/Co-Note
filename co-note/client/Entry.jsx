import { useState } from 'react'
import { api, fields } from './api.js'

export default function Entry({ entry, onChange, onError, onOpen }) {
  const [editing, setEditing] = useState(false)
  const url = `/entries/${entry.id}`
  const save = (e) => api(url, fields(e), 'PUT').then(() => { setEditing(false); onChange() }, onError)
  const remove = () => confirm('Delete this note?') && api(url, undefined, 'DELETE').then(onChange, onError)
  return (
    <article className="card entry">
      <div className="muted">{entry.saved && <span className="tag">Saved from feed</span>}{new Date(entry.created_at).toLocaleDateString()}</div>
      {editing ? (
        <form className="comments" onSubmit={save}>
          <textarea name="body" defaultValue={entry.body} rows="3" />
          <div><button className="main">Save</button></div>
        </form>
      ) : <p>{entry.body}</p>}
      {entry.image && <img src={entry.image} alt="Attachment" />}
      <div className="row">
        {entry.note_id && <button onClick={() => onOpen(entry.note_id)}>View original</button>}
        {!entry.saved && <button onClick={() => setEditing(!editing)}>{editing ? 'Cancel' : 'Edit'}</button>}
        <button onClick={remove}>Delete</button>
      </div>
    </article>
  )
}
