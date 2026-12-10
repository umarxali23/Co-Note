import { useState } from 'react'
import { api } from './api.js'
import { matches } from './router.js'

export default function Onboarding({ courses, onDone }) {
  const [picked, setPicked] = useState([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const toggle = (id) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id].slice(-2))
  const finish = () => Promise.all(picked.map((id) => api(`/courses/${id}/membership`, { join: true })))
    .then(onDone, (x) => setError(x.message))
  return (
    <section className="card narrow">
      <h2>Pick your first courses</h2>
      <p className="muted">Choose 1 or 2. You can search for and join more later.</p>
      <input type="search" placeholder="Search courses" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="choices">
        {courses.filter((c) => matches(c, search)).map((c) => (
          <button key={c.id} className={picked.includes(c.id) ? 'on' : ''} aria-pressed={picked.includes(c.id)} onClick={() => toggle(c.id)}>
            {picked.includes(c.id) && '✓ '}{c.code} · {c.title}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      <button className="main" disabled={!picked.length} onClick={finish}>Continue ({picked.length}/2)</button>
    </section>
  )
}
