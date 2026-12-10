import { useState } from 'react'
import { api, fields } from './api.js'

export default function About({ course, onChange }) {
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const save = (e) => api(`/courses/${course.id}`, fields(e)).then(() => { setEditing(false); onChange() }, (x) => setError(x.message))
  return (
    <section className="card about">
      <b>About c/{course.code}</b>
      <p>{course.about || 'No description yet.'}</p>
      <p className="muted">{course.members} member{course.members !== 1 && 's'}{course.owner && ' · You own this course'}</p>
      {course.owner && <button className="main" onClick={() => setEditing(!editing)}>{editing ? 'Cancel' : 'Manage workspace'}</button>}
      {editing && (
        <form className="comments" onSubmit={save}>
          <input name="title" defaultValue={course.title} required />
          <textarea name="about" defaultValue={course.about} placeholder="About this course" />
          <button className="main">Save</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
    </section>
  )
}
