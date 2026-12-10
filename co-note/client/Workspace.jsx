import { useState } from 'react'
import { api, fields } from './api.js'

export default function Workspace({ course, onChange }) {
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState('')
  const show = (x) => setMessage(x.message)
  const toggle = () => api(`/courses/${course.id}/membership`, { join: !course.joined }).then(onChange, show)
  const save = (e) => api(`/courses/${course.id}`, fields(e)).then(() => { setEditing(false); onChange() }, show)
  return (
    <section className="card">
      <h2>{course.code} · {course.title}</h2>
      <p>{course.about}</p>
      <p className="muted">{course.members} member{course.members !== 1 && 's'}{course.owner && ' · You own this workspace'}</p>
      <div className="row">
        {!course.owner && <button className="main" onClick={toggle}>{course.joined ? 'Leave' : 'Join'}</button>}
        {course.owner && <button className="main" onClick={() => setEditing(!editing)}>Manage workspace</button>}
        <button onClick={() => setMessage('Invites are not available in this prototype yet')}>Invite</button>
      </div>
      {editing && (
        <form onSubmit={save}>
          <input name="title" defaultValue={course.title} required />
          <textarea name="about" defaultValue={course.about} placeholder="About this workspace" />
          <button className="main">Save</button>
        </form>
      )}
      {message && <p className="muted">{message}</p>}
    </section>
  )
}
