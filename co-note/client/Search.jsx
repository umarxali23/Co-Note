import { useState } from 'react'
import { api } from './api.js'
import { go, coursePath, matches } from './router.js'

export default function Search({ courses, onChange }) {
  const [search, setSearch] = useState('')
  const found = courses.filter((c) => matches(c, search))
  const open = (path) => { setSearch(''); go(path) }
  const join = (c) => api(`/courses/${c.id}/membership`, { join: true }).then(onChange, (x) => alert(x.message))
  const submit = (e) => { e.preventDefault(); if (search.trim() && found[0]) open(coursePath(found[0].code)) }
  return (
    <div className="search">
      <form onSubmit={submit}>
        <input type="search" aria-label="Search courses" placeholder="Search courses" value={search} onChange={(e) => setSearch(e.target.value)} />
      </form>
      {search.trim() && (
        <div className="results">
          {found.map((c) => (
            <div className="result" key={c.id}>
              <button className="plain" onClick={() => open(coursePath(c.code))}>
                <b>c/{c.code}</b><span className="muted">{c.title} · {c.members} member{c.members !== 1 && 's'}</span>
              </button>
              {c.joined ? <span className="muted">Joined</span> : <button className="main" onClick={() => join(c)}>Join</button>}
            </div>
          ))}
          {!found.length && <p className="muted">No course found.</p>}
          <button onClick={() => open('/new-course')}>+ Create a course</button>
        </div>
      )}
    </div>
  )
}
