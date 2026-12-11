import { useState } from 'react'
import { api } from './api.js'
import { matches } from './router.js'

export default function Onboarding({ courses, onDone }) {
  const [picked, setPicked] = useState([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const toggle = (id) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id].slice(-2))
  const finish = () => Promise.all(picked.map((id) => api(`/courses/${id}/membership`, { join: true }))).then(onDone, (x) => setError(x.message))
  return (
    <div className="fill-page">
      <section className="modal">
        <h2>Pick your first courses</h2>
        <p className="sub">Choose 1 or 2. You can search for and join more later.</p>
        <div className="mfield"><input type="search" placeholder="Search courses" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <div className="picks">
          {courses.filter((c) => matches(c, search)).map((c) => (
            <button key={c.id} className={picked.includes(c.id) ? 'mrow on' : 'mrow'} aria-pressed={picked.includes(c.id)} onClick={() => toggle(c.id)}>
              <span className="radio" />{c.title} <span className="muted">{c.code}</span>
            </button>
          ))}
        </div>
        <div className="err">{error}</div>
        <button className="btn btn-maroon btn-block" disabled={!picked.length} onClick={finish}>Continue ({picked.length}/2)</button>
      </section>
    </div>
  )
}
