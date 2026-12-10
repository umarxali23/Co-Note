import { useEffect, useState } from 'react'
import { api } from './api.js'
import NewNote from './NewNote.jsx'
import Note from './Note.jsx'

export default function Feed() {
  const [courses, setCourses] = useState([])
  const [notes, setNotes] = useState([])
  const [course, setCourse] = useState('')
  const [sort, setSort] = useState('new')
  const [writing, setWriting] = useState(false)
  const [error, setError] = useState('')
  const show = (x) => setError(x.message)
  const load = () => api(`/notes?sort=${sort}&course=${course}`).then(setNotes, show)
  useEffect(() => { api('/courses').then(setCourses, show) }, [])
  useEffect(() => { load() }, [sort, course])
  const vote = (note, v) => api(`/notes/${note.id}/vote`, { value: note.mine === v ? 0 : v }).then(load, show)
  const pick = (id, label) => (
    <button key={id} className={course === id ? 'on' : ''} onClick={() => setCourse(id)}>{label}</button>
  )
  return (
    <div className="layout">
      <aside>{pick('', 'All courses')}{courses.map((c) => pick(c.id, c.code))}</aside>
      <main>
        <div className="row">
          {['new', 'top'].map((s) => (
            <button key={s} className={sort === s ? 'on' : ''} onClick={() => setSort(s)}>{s === 'new' ? 'New' : 'Top'}</button>
          ))}
          <button className="main" onClick={() => setWriting(!writing)}>{writing ? 'Cancel' : '+ New note'}</button>
        </div>
        {error && <p className="error">{error}</p>}
        {writing && <NewNote courses={courses} onDone={() => { setWriting(false); load() }} />}
        {notes.map((n) => <Note key={n.id} note={n} onVote={vote} />)}
        {!notes.length && <p className="muted">No notes yet.</p>}
      </main>
    </div>
  )
}
