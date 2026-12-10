import { useState } from 'react'
import { api, fields } from './api.js'

export default function NewCourse({ onDone }) {
  const [error, setError] = useState('')
  const submit = (e) => {
    const data = fields(e)
    api('/courses', data).then(() => onDone(data.code.trim().toUpperCase()), (x) => setError(x.message))
  }
  return (
    <form onSubmit={submit}>
      <input name="code" placeholder="Course code" required />
      <input name="title" placeholder="Course title" required />
      <textarea name="about" placeholder="About this workspace" />
      {error && <p className="error">{error}</p>}
      <button className="main">Create workspace</button>
    </form>
  )
}
