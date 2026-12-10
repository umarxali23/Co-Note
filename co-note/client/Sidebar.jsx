import { go, coursePath } from './router.js'

export default function Sidebar({ courses, current }) {
  const link = (path, label, on) => <button key={path} className={on ? 'on' : ''} onClick={() => go(path)}>{label}</button>
  return (
    <aside>
      {link('/', 'Home', !current)}
      <div className="muted">Your courses</div>
      {courses.filter((c) => c.joined).map((c) => link(coursePath(c.code), 'c/' + c.code, current?.id === c.id))}
      {link('/new-course', '+ New course')}
    </aside>
  )
}
