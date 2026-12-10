import { useState } from 'react'
import { api, fields } from './api.js'

export default function NewNote({ courses, selected, onDone }) {
  const [error, setError] = useState('')
  const submit = (e) => api('/notes', fields(e)).then(onDone, (x) => setError(x.message))
  return (
    <form onSubmit={submit}>
      <select name="course" defaultValue={selected || undefined}>{courses.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.title}</option>)}</select>
      <select name="type">{['Summary', 'Explanation', 'Revision', 'Question'].map((t) => <option key={t}>{t}</option>)}</select>
      <input name="topic" placeholder="Topic" required />
      <input name="title" placeholder="Title" required />
      <textarea name="body" placeholder="Write your note" rows="5" required />
      {error && <p className="error">{error}</p>}
      <button className="main">Post</button>
    </form>
  )
}
