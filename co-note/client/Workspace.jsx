import { useState } from 'react'
import { api } from './api.js'

export default function Workspace({ course, onChange }) {
  const [message, setMessage] = useState('')
  const show = (x) => setMessage(x.message)
  const toggle = () => api(`/courses/${course.id}/membership`, { join: !course.joined }).then(onChange, show)
  return (
    <section className="banner">
      <div className="icon">{course.code[0]}</div>
      <div className="content">
        <h2>c/{course.code}</h2>
        <div className="muted">{course.title}</div>
      </div>
      <div className="row">
        {!course.owner && <button className={course.joined ? '' : 'main'} onClick={toggle}>{course.joined ? 'Leave' : 'Join'}</button>}
        <button onClick={() => setMessage('Invites are not available in this prototype yet')}>Invite</button>
      </div>
      {message && <p className="muted">{message}</p>}
    </section>
  )
}
