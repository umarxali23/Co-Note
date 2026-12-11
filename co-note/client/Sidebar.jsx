import { go, coursePath } from './router.js'
import { Icon } from './ui.jsx'

export default function Sidebar({ app, page, course }) {
  const item = (icon, label, onClick, on) => <button className={on ? 'nav-item on' : 'nav-item'} onClick={onClick}><Icon name={icon} />{label}</button>
  return (
    <nav className="side" aria-label="Main navigation">
      {item('home', 'Home', () => go('/'), !page || page === 'note')}
      {item('compass', 'Explore', () => app.open({ type: 'explore' }))}
      {item('layers', 'My Space', () => go('/space'))}
      <div className="rule" />
      <div className="side-h"><span>My Courses</span><button className="icon-btn" aria-label="Find courses" onClick={() => app.open({ type: 'explore' })}><Icon name="plus" /></button></div>
      <div className="side-list">
        {app.joined.map((c) => <button key={c.id} className={course?.id === c.id ? 'course on' : 'course'} onClick={() => go(coursePath(c.code))}>{c.title}</button>)}
      </div>
    </nav>
  )
}
