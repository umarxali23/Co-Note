import { useEffect, useState } from 'react'
import { api } from './api.js'
import { go } from './router.js'
import Sidebar from './Sidebar.jsx'
import NewNote from './NewNote.jsx'
import Note from './Note.jsx'
import Workspace from './Workspace.jsx'
import About from './About.jsx'

export default function Feed({ courses, course, noteId, onChange }) {
  const [notes, setNotes] = useState()
  const [sort, setSort] = useState('new')
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [writing, setWriting] = useState(false)
  const [error, setError] = useState('')
  const show = (x) => setError(x.message)
  const load = () => api(`/notes?sort=${sort}&course=${course?.id ?? ''}`).then(setNotes, show)
  useEffect(() => { load() }, [sort])
  const vote = (note, v) => api(`/notes/${note.id}/vote`, { value: note.mine === v ? 0 : v }).then(load, show)
  const remove = (note) => confirm('Delete this note?') && api(`/notes/${note.id}`, undefined, 'DELETE').then(load, show)
  const joined = courses.filter((c) => c.joined)
  const codes = joined.map((c) => c.code)
  const shown = notes?.filter((n) => noteId ? n.id === noteId
    : (course || codes.includes(n.course)) && (!type || n.type === type) && `${n.title} ${n.topic} ${n.body}`.toLowerCase().includes(search.toLowerCase()))
  const canPost = !noteId && (course ? course.joined : joined.length > 0)
  return (
    <div className="page">
      {course && <Workspace course={course} onChange={onChange} />}
      <div className="layout">
        <Sidebar courses={courses} current={course} />
        <main>
          {noteId ? <div><button onClick={() => go('/')}>← Home</button></div> : (
            <>
              <div className="row">
                {['new', 'top'].map((s) => (
                  <button key={s} className={sort === s ? 'on' : ''} onClick={() => setSort(s)}>{s === 'new' ? 'New' : 'Top'}</button>
                ))}
                {canPost && <button className="main" onClick={() => setWriting(!writing)}>{writing ? 'Cancel' : '+ New note'}</button>}
              </div>
              <div className="row filters">
                <input type="search" placeholder={course ? `Search notes in c/${course.code}` : 'Search your notes'} value={search} onChange={(e) => setSearch(e.target.value)} />
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="">All types</option>
                  {['Summary', 'Explanation', 'Revision', 'Question'].map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
            </>
          )}
          {error && <p className="error">{error}</p>}
          {writing && canPost && <NewNote courses={course ? [course] : joined} onDone={() => { setWriting(false); load() }} />}
          {shown?.map((n) => <Note key={n.id} note={n} onVote={vote} onDelete={remove} onReply={load} />)}
          {shown && !shown.length && <p className="muted">{noteId ? 'This note is no longer available.' : 'No notes found.'}</p>}
        </main>
        {course && <About course={course} onChange={onChange} />}
      </div>
    </div>
  )
}
