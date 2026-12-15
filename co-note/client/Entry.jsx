import { useState } from 'react'
import { api, fields, download } from './api.js'
import { go } from './router.js'
import { Icon, More, plural, size } from './ui.jsx'

export default function Entry({ app, entry, thread, shared, onChange }) {
  const [editing, setEditing] = useState(false)
  const url = `/entries/${entry.id}`
  const save = (e) => api(url, fields(e), 'PUT').then(() => { setEditing(false); onChange() }, app.fail)
  const remove = () => confirm('Delete this note?') && api(url, undefined, 'DELETE').then(() => { onChange(); app.reload() }, app.fail)
  if (editing) return (
    <article className="card snote edit">
      <form onSubmit={save}>
        <textarea name="body" aria-label="Edit note" defaultValue={entry.body} />
        <div className="row"><button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button><button className="btn btn-maroon">Save</button></div>
      </form>
    </article>
  )
  const lines = entry.body.split('\n')
  const title = lines.length > 1 && lines[0]
  return (
    <article className={entry.saved ? 'card snote saved' : 'card snote'}>
      <div className="top">
        {entry.saved && <span className="chip saved">Saved from feed</span>}
        {thread && <span className="chip topic"># {thread.name}</span>}
        {shared && <span className="chip">u/{entry.poster}</span>}
        <span>{new Date(entry.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
        {(entry.own && !entry.saved || entry.removable) && (
          <More className="icon-btn more">
            {entry.own && !entry.saved && <button onClick={() => setEditing(true)}>Edit</button>}
            {entry.removable && <button className="danger" onClick={remove}>Delete</button>}
          </More>
        )}
      </div>
      {title && <h3>{title}</h3>}
      <p>{(title ? lines.slice(1).join('\n') : entry.body).trim()}</p>
      {entry.image && <img src={entry.image} alt="Attachment" />}
      {entry.file_name && (
        <div className="fileline">
          <Icon name="file" /><span className="nm">{entry.file_name}<span className="muted"> · {size(entry.file_size)}</span></span>
          <button type="button" className="btn btn-ghost" onClick={() => download(`/entries/${entry.id}/file`, entry.file_name).catch(app.fail)}>Download</button>
        </div>
      )}
      {entry.saved && (
        <div className="foot">
          {entry.note_id ? <><span>u/{entry.author} · {entry.course} · {plural(entry.score, 'vote')}</span><a href={'/note/' + entry.note_id} onClick={(e) => { e.preventDefault(); go('/note/' + entry.note_id) }}>Open in feed ›</a></> : <span>The original note was deleted.</span>}
        </div>
      )}
    </article>
  )
}
