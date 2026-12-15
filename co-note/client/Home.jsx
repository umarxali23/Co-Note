import { useEffect, useState } from 'react'
import { api } from './api.js'
import { go, usePath } from './router.js'
import TopBar from './TopBar.jsx'
import Sidebar from './Sidebar.jsx'
import Feed from './Feed.jsx'
import NotePage from './NotePage.jsx'
import Space from './Space.jsx'
import Modals from './Modals.jsx'
import Onboarding from './Onboarding.jsx'

export default function Home({ name, onLogout }) {
  const path = usePath()
  const [courses, setCourses] = useState()
  const [notes, setNotes] = useState()
  const [ready, setReady] = useState()
  const [modal, setModal] = useState()
  const [toast, setToast] = useState('')
  const [query, setQuery] = useState('')
  const say = (text) => { setToast(text); setTimeout(() => setToast(''), 3500) }
  const fail = (x) => say(x.message)
  const reload = () => Promise.all([api('/courses'), api('/notes?sort=new')]).then(([c, n]) => {
    setCourses(c)
    setNotes(n)
    setReady((r) => r ?? c.some((x) => x.joined))
  }, fail)
  useEffect(() => { reload() }, [])
  useEffect(() => { setQuery('') }, [path])
  const act = (request) => request.then(reload, fail)
  if (!courses) return <div className="fill-page muted">{toast || 'Loading…'}</div>
  if (!ready) return <Onboarding courses={courses} onDone={() => reload().then(() => { setReady(true); go('/') })} />
  const app = {
    name, courses, notes, reload, say, fail, act, open: setModal,
    joined: courses.filter((c) => c.joined),
    toggleJoin: (c) => act(api(`/courses/${c.id}/membership`, { join: !c.joined })),
    vote: (note, value) => act(api(`/notes/${note.id}/vote`, { value })),
    remove: (note) => confirm('Delete this note?') && api(`/notes/${note.id}`, undefined, 'DELETE').then(() => { if (path.startsWith('/note/')) go('/'); reload() }, fail),
    invite: (course) => setModal({ type: 'invite', course }),
  }
  const [, page, value, marker, topicValue] = path.split('/')
  const urlTopic = page === 'c' && marker === 't' ? decodeURIComponent(topicValue || '') : ''
  const course = page === 'c' ? courses.find((c) => c.code === decodeURIComponent(value)) : undefined
  return (
    <div id="app">
      <TopBar app={app} query={query} setQuery={setQuery} inSpace={page === 'space'} onLogout={onLogout} />
      <div className="shell">
        {page === 'space' ? <Space app={app} query={query} /> : (
          <>
            <Sidebar app={app} page={page} course={course} />
            <main className="main">
              {page === 'note' ? <NotePage app={app} note={notes.find((n) => n.id === Number(value))} />
                : page === 'c' && !course ? <div className="card empty"><h3>Course not found</h3></div>
                : <Feed key={path} app={app} course={course} urlTopic={urlTopic} />}
            </main>
          </>
        )}
      </div>
      <Modals app={app} modal={modal} onClose={() => setModal()} />
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}
