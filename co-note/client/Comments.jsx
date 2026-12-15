import { useEffect, useState } from 'react'
import { api, fields } from './api.js'
import { Avatar, Votes, ago, score } from './ui.jsx'

export default function Comments({ app, note }) {
  const [list, setList] = useState([])
  const [replyTo, setReplyTo] = useState()
  const [editing, setEditing] = useState()
  const [sort, setSort] = useState('top')
  const load = () => api(`/notes/${note}/comments`).then(setList, app.fail)
  useEffect(() => { load() }, [])
  const send = (parent) => (e) => {
    const data = fields(e), form = e.target
    api(`/notes/${note}/comments`, { ...data, parent }).then(() => { form.reset(); setReplyTo(); load(); app.reload() }, app.fail)
  }
  const save = (c) => (e) => api(`/comments/${c.id}`, fields(e), 'PUT').then(() => { setEditing(); load() }, app.fail)
  const remove = (c) => confirm('Delete this comment and its replies?') && api(`/comments/${c.id}`, undefined, 'DELETE').then(() => { load(); app.reload() }, app.fail)
  const vote = (c, value) => api(`/comments/${c.id}/vote`, { value }).then(load, app.fail)
  const tree = (parent) => {
    const found = list.filter((c) => c.parent_id === parent)
    return sort === 'top' ? score(found) : found.reverse()
  }
  const comment = (c) => {
    const replies = tree(c.id)
    return (
      <div className="comment" key={c.id}>
        <div><Avatar small /></div>
        <div className="cmain">
          <div className="cmeta"><b>u/{c.author}</b><span>· {ago(c.created_at)}</span></div>
          {editing === c.id ? (
            <form className="reply" onSubmit={save(c)}>
              <textarea name="body" aria-label="Edit comment" defaultValue={c.body} required autoFocus />
              <div className="row"><button type="button" className="btn btn-ghost" onClick={() => setEditing()}>Cancel</button><button className="btn btn-maroon">Save</button></div>
            </form>
          ) : <p className="ctext">{c.body}</p>}
          <div className="cacts">
            <div className="cvotes"><Votes item={c} onVote={vote} /></div>
            <button className="mlink" onClick={() => setReplyTo(replyTo === c.id ? undefined : c.id)}>Reply</button>
            {c.own && <button className="mlink" onClick={() => setEditing(c.id)}>Edit</button>}
            {c.removable && <button className="mlink" onClick={() => remove(c)}>Delete</button>}
          </div>
          {replyTo === c.id && (
            <form className="reply" onSubmit={send(c.id)}>
              <textarea name="body" placeholder={`Reply to u/${c.author}...`} required />
              <div className="row"><button type="button" className="btn btn-ghost" onClick={() => setReplyTo()}>Cancel</button><button className="btn btn-maroon">Reply</button></div>
            </form>
          )}
        </div>
        {replies.length > 0 && <><div className="thread" /><div className="replies">{replies.map(comment)}</div></>}
      </div>
    )
  }
  return (
    <>
      <form className="card cbox" onSubmit={send()}>
        <textarea name="body" aria-label="Add a comment" placeholder="Add a comment..." required />
        <div className="row"><button className="btn btn-maroon">Comment</button></div>
      </form>
      <div className="ch"><h2>Comments</h2><label className="sort">Sort:<select value={sort} onChange={(e) => setSort(e.target.value)}><option value="top">Top</option><option value="new">Newest</option></select></label></div>
      <div>{tree(null).map(comment)}{!list.length && <p className="muted">No comments yet. Start the discussion.</p>}</div>
    </>
  )
}
