import { useEffect, useState } from 'react'
import { api } from './api.js'
import { go, usePath } from './router.js'
import Feed from './Feed.jsx'
import Space from './Space.jsx'
import Search from './Search.jsx'
import Onboarding from './Onboarding.jsx'
import NewCourse from './NewCourse.jsx'

export default function Home({ name, onLogout }) {
  const path = usePath()
  const [courses, setCourses] = useState()
  const [ready, setReady] = useState()
  const [error, setError] = useState('')
  const load = () => api('/courses').then((list) => {
    setCourses(list)
    setReady((r) => r ?? list.some((c) => c.joined))
  }, (x) => setError(x.message))
  useEffect(() => { load() }, [])
  if (!courses) return <p className="auth muted">{error || 'Loading…'}</p>
  if (!ready) return <Onboarding courses={courses} onDone={() => load().then(() => { setReady(true); go('/') })} />
  const tab = (to, label, on) => <button className={on ? 'on' : ''} onClick={() => go(to)}>{label}</button>
  const [, page, value] = path.split('/')
  const screen = () => {
    if (page === 'space') return <Space onOpen={(id) => go('/note/' + id)} />
    if (page === 'new-course') return <div className="narrow"><h2>Create a course</h2><NewCourse onDone={(code) => load().then(() => go('/c/' + encodeURIComponent(code)))} /></div>
    const course = page === 'c' ? courses.find((c) => c.code === decodeURIComponent(value)) : undefined
    if (page === 'c' && !course) return <p className="narrow muted">That course does not exist.</p>
    return <Feed key={path} courses={courses} course={course} noteId={page === 'note' ? Number(value) : undefined} onChange={load} />
  }
  return (
    <>
      <header>
        <button className="logo" onClick={() => go('/')}>Co-Note</button>
        <Search courses={courses} onChange={load} />
        <nav className="row">{tab('/', 'Home', !page)}{tab('/space', 'My Space', page === 'space')}</nav>
        <span>{name} <button onClick={onLogout}>Log out</button></span>
      </header>
      {screen()}
    </>
  )
}
