import { useEffect, useState } from 'react'
import { api, fields } from './api.js'

export default function Comments({ note, onReply }) {
  const [list, setList] = useState([])
  const [replyTo, setReplyTo] = useState()
  const [error, setError] = useState('')
  const show = (x) => setError(x.message)
  const load = () => api(`/notes/${note}/comments`).then(setList, show)
  useEffect(() => { load() }, [])
  const send = (parent) => (e) => {
    const data = fields(e), form = e.target
    api(`/notes/${note}/comments`, { ...data, parent }).then(() => { form.reset(); setReplyTo(); setError(''); load(); onReply() }, show)
  }
  const box = (parent) => (
    <form onSubmit={send(parent)}>
      <input name="body" placeholder={parent ? 'Write a reply' : 'Add a comment'} required />
      <div><button className="main">Send</button></div>
    </form>
  )
  const thread = (parent) => list.filter((c) => c.parent_id === parent).map((c) => (
    <div className="thread" key={c.id}>
      <div className="muted">{c.author}</div>
      <p>{c.body}</p>
      <button className="link" onClick={() => setReplyTo(replyTo === c.id ? undefined : c.id)}>Reply</button>
      {replyTo === c.id && box(c.id)}
      {thread(c.id)}
    </div>
  ))
  return (
    <div className="comments">
      {thread(null)}
      {error && <p className="error">{error}</p>}
      {box(null)}
    </div>
  )
}
