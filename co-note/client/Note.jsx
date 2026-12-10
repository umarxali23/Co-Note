import { useState } from 'react'
import Comments from './Comments.jsx'
import SaveTo from './SaveTo.jsx'
import { go, coursePath } from './router.js'

export default function Note({ note, onVote, onDelete, onReply }) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const arrow = (v, symbol, name) => (
    <button aria-label={name + 'vote'} className={note.mine === v ? name : ''} onClick={() => onVote(note, v)}>{symbol}</button>
  )
  return (
    <article className="card note">
      <div className="vote">{arrow(1, '▲', 'up')}<b>{note.score}</b>{arrow(-1, '▼', 'down')}</div>
      <div className="content">
        <button className="tag" onClick={() => go(coursePath(note.course))}>c/{note.course}</button><span className="tag">{note.type}</span>
        <h3><button className="plain" onClick={() => go('/note/' + note.id)}>{note.title}</button></h3>
        <div className="muted">{note.author} · {note.topic} · {new Date(note.created_at).toLocaleDateString()}</div>
        <p>{note.body}</p>
        <div className="row">
          <button onClick={() => setOpen(!open)}>Comments ({note.replies})</button>
          <button onClick={() => setSaving(!saving)}>Save to…</button>
          {note.removable && <button onClick={() => onDelete(note)}>Delete</button>}
        </div>
        {saving && <SaveTo note={note.id} />}
        {open && <Comments note={note.id} onReply={onReply} />}
      </div>
    </article>
  )
}
