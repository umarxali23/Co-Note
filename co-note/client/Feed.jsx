import { useState } from 'react'
import { go, coursePath, topicPath } from './router.js'
import NoteCard from './NoteCard.jsx'
import { Icon, Avatar, More, types, plural, score } from './ui.jsx'

export default function Feed({ app, course, urlTopic = '' }) {
  const [type, setType] = useState('')
  const [localTopic, setLocalTopic] = useState('')
  const topic = course ? urlTopic : localTopic
  const setTopic = (t) => course ? go(t ? topicPath(course.code, t) : coursePath(course.code)) : setLocalTopic(t)
  const [sort, setSort] = useState('top')
  if (!app.notes) return null
  const codes = course ? [course.code] : app.joined.map((c) => c.code)
  const all = app.notes.filter((n) => codes.includes(n.course))
  const filtered = all.filter((n) => (!type || n.type === type) && (!topic || n.topic === topic))
  const list = sort === 'top' ? score(filtered) : filtered
  const topics = Object.entries(all.reduce((t, n) => ({ ...t, [n.topic]: (t[n.topic] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const canPost = course ? course.joined : app.joined.length > 0
  const create = () => canPost ? app.open({ type: 'note', course }) : app.say('Join a course to post in it')
  const first = app.joined[0]
  const pill = (value, label) => <button key={label} className={type === value ? 'pill on' : 'pill'} onClick={() => setType(value)}>{label}</button>
  const topicPanel = (title) => (
    <section className="panel">
      <h2><Icon name="hash" />{title}</h2>
      <div className="tlist">
        {topics.map(([t, n]) => <button key={t} className={topic === t ? 'trow on' : 'trow'} onClick={() => setTopic(topic === t ? '' : t)}><span>#</span>{t}<span className="n">{plural(n, 'note')}</span></button>)}
        {!topics.length && <p className="muted">No topics yet.</p>}
      </div>
    </section>
  )
  return (
    <div className="wrap">
      <div className="col">
        {course ? (
          <section className="card whead">
            <span className="wicon">{course.title[0].toUpperCase()}</span>
            <div className="info"><h1>{course.title}</h1><p className="muted">c/{course.code}{topic && ` › # ${topic}`}</p><p className="muted">{course.about}</p></div>
            <div className="join">
              <span className="muted small">{plural(course.members, 'member')}</span>
              <div className="jbtns">
                <button className="btn btn-ghost" onClick={() => app.invite(course)}><Icon name="users" />Invite</button>
                {!course.owner && <button className={course.joined ? 'btn joined' : 'btn btn-maroon'} onClick={() => app.toggleJoin(course)}>{course.joined && <Icon name="check" />}{course.joined ? 'Joined' : 'Join'}</button>}
              </div>
            </div>
            {course.owner && <More className="icon-btn more"><button onClick={() => app.open({ type: 'manage', course })}>Manage workspace</button></More>}
          </section>
        ) : <h1 className="page-h">Your Feed</h1>}
        <div className="toolbar">
          <div className="chips">
            {pill('', 'All Notes')}{types.map((t) => pill(t, t))}
            {topic && <button className="pill on" onClick={() => setTopic('')}>Topic: {topic} ✕</button>}
          </div>
          <span className="grow" />
          <label className="sort">Sort:<select value={sort} onChange={(e) => setSort(e.target.value)}><option value="top">Top Rated</option><option value="new">Newest</option></select></label>
        </div>
        <div className="card create">
          <span className="tile"><Icon name="pencil" /></span>
          <div className="t"><h2>{course ? 'Create a Note in this course' : 'Create a Note'}</h2><p className="muted">Share an explanation, summary, or ask a question.</p></div>
          <button className="btn btn-maroon" onClick={create}><Icon name="plus" />Create Note</button>
        </div>
        {list.map((n) => <NoteCard key={n.id} app={app} note={n} />)}
        {list.length ? <p className="end">You’re all caught up.</p> : <div className="card empty"><h3>No notes found</h3><p>Try another filter or create the first note.</p></div>}
      </div>
      <aside className="col-side">
        {course ? (
          <>
            <section className="panel">
              <h2>About</h2><p>{course.about || 'No description yet.'}</p><div className="hr" />
              <div className="kv"><span>Created: {new Date(course.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span><span>{plural(all.length, 'note')} · {plural(course.members, 'member')}</span></div>
            </section>
            {topicPanel('Topics')}
            {course.owner_name && (
              <section className="panel">
                <h2>Owner</h2><div className="owner"><Avatar />u/{course.owner_name}</div>
                {course.owner && (
                  <div className="stack">
                    <button className="btn btn-maroon btn-block" onClick={() => app.open({ type: 'manage', course })}>Manage workspace</button>
                    <button className="btn btn-violet btn-block" onClick={() => app.invite(course)}><Icon name="users" />Invite members</button>
                    <p className="muted small">Visible to workspace owners only.</p>
                  </div>
                )}
              </section>
            )}
          </>
        ) : (
          <>
            {first && (
              <section className="panel">
                <h2><Icon name="users" />Your Workspace</h2><p><b>{first.title}</b></p><p className="muted">{plural(first.members, 'member')}</p>
                <button className="btn btn-violet btn-block" onClick={() => go(coursePath(first.code))}>View Workspace</button>
              </section>
            )}
            {topicPanel('Popular Topics')}
            <section className="panel">
              <h2><Icon name="zap" />Quick Actions</h2>
              <div className="stack">
                <button className="btn btn-maroon btn-block" onClick={create}><Icon name="pencil" />Create Note</button>
                <button className="btn btn-violet btn-block" onClick={() => app.open({ type: 'explore' })}><Icon name="users" />Join a Workspace</button>
              </div>
            </section>
          </>
        )}
      </aside>
    </div>
  )
}
