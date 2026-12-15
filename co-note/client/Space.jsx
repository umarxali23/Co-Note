import { useEffect, useState } from 'react'
import { api } from './api.js'
import { go } from './router.js'
import Entry from './Entry.jsx'
import Composer from './Composer.jsx'
import { Icon, More, plural } from './ui.jsx'

export default function Space({ app, query }) {
  const [spaces, setSpaces] = useState()
  const [spaceId, setSpace] = useState()
  const [threadId, setThread] = useState()
  const [entries, setEntries] = useState([])
  const space = spaces?.find((s) => s.id === spaceId) ?? spaces?.[0]
  const thread = space?.threads.find((t) => t.id === threadId)
  const load = () => api('/spaces').then(setSpaces, app.fail)
  const loadEntries = () => space ? api(`/spaces/${space.id}/entries`).then(setEntries, app.fail) : setEntries([])
  const joined = (id) => load().then(() => { setSpace(id); setThread() })
  useEffect(() => {
    load()
    const code = new URLSearchParams(location.search).get('join')
    if (code) { history.replaceState(null, '', '/space'); app.open({ type: 'joinspace', code, onJoined: joined }) }
  }, [])
  useEffect(() => { setEntries([]); loadEntries() }, [space?.id])
  const ask = (title, label, path, method, value) => app.open({
    type: 'name', title, label, value,
    onSave: (name) => api(path, { name }, method).then((made) => { if (path === '/spaces') { setSpace(made.id); setThread() } return load() }, app.fail),
  })
  const remove = (path, what) => confirm(`Delete this ${what} and everything in it?`) &&
    api(path, undefined, 'DELETE').then(() => { setThread(); load().then(loadEntries) }, app.fail)
  const addCourse = () => ask('Add course', 'Course name', '/spaces', 'POST')
  const shown = entries.filter((e) => (!thread || e.thread_id === thread.id) && e.body.toLowerCase().includes(query.trim().toLowerCase()))
  const day = (e) => new Date(e.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
  return (
    <>
      <nav className="side" aria-label="My Space navigation">
        <div className="side-title">My Space</div>
        <button className="nav-item boxed" onClick={() => go('/')}><Icon name="left" />Back to Feed</button>
        <div className="rule" />
        <div className="side-h"><span>My Courses</span></div>
        <div className="side-list">
          {spaces?.map((s) => [
            <button key={s.id} className={space?.id === s.id ? 'course on' : 'course'} onClick={() => { setSpace(s.id); setThread() }}>{s.name}</button>,
            space?.id === s.id && (
              <div className="threads" key={'t' + s.id}>
                <button className={thread ? 'trd' : 'trd on'} onClick={() => setThread()}>All notes</button>
                {s.threads.map((t) => <button key={t.id} className={thread?.id === t.id ? 'trd on' : 'trd'} onClick={() => setThread(t.id)}><span className="hs">#</span>{t.name}</button>)}
                {s.owner && <button className="trd add" onClick={() => ask('New thread', 'Thread name', `/spaces/${s.id}/threads`, 'POST')}>+ New thread</button>}
              </div>
            ),
          ])}
        </div>
        <div className="side-foot">
          <button className="btn btn-ghost btn-block" onClick={() => app.open({ type: 'joinspace', onJoined: joined })}><Icon name="users" />Join a Space</button>
          <button className="btn btn-maroon btn-block" onClick={addCourse}><Icon name="plus" />Add Course</button>
        </div>
      </nav>
      <main className="main ms">
        <div className="ms-h">
          <div>
            <h1>{space?.name ?? 'My Space'}</h1>
            {space ? <p className="sub">{thread && <span className="chip topic"># {thread.name}</span>}{plural(shown.length, 'note')}{space.members > 1 && ` · ${plural(space.members, 'member')}`}{!space.owner && ` · shared by u/${space.owner_name}`}</p> : <p className="muted">Add a course to begin</p>}
          </div>
          {space && (
            <div className="ms-actions">
              <button className="btn btn-ghost" onClick={() => app.open({ type: 'invitespace', space })}><Icon name="users" />Invite</button>
              <More>
                {space.owner && <button onClick={() => ask('Rename course', 'Course name', `/spaces/${space.id}`, 'PUT', space.name)}>Rename course</button>}
                {space.owner && thread && <button onClick={() => ask('Rename thread', 'Thread name', `/threads/${thread.id}`, 'PUT', thread.name)}>Rename thread</button>}
                {space.owner && thread && <button className="danger" onClick={() => remove(`/threads/${thread.id}`, 'thread')}>Delete thread</button>}
                {space.owner ? <button className="danger" onClick={() => remove(`/spaces/${space.id}`, 'course')}>Delete course</button>
                  : <button className="danger" onClick={() => confirm('Leave this space?') && api(`/spaces/${space.id}/membership`, undefined, 'DELETE').then(() => { setSpace(); setThread(); load() }, app.fail)}>Leave space</button>}
              </More>
            </div>
          )}
        </div>
        <div className="ms-wrap">
          <div className="ms-rule" />
          <div className="stream">
            {shown.map((e, i) => [
              day(e) !== (shown[i - 1] && day(shown[i - 1])) && <div className="dsep" key={'d' + e.id}>{day(e)}</div>,
              <Entry key={e.id} app={app} entry={e} shared={space.members > 1} thread={!thread && space.threads.find((t) => t.id === e.thread_id)} onChange={loadEntries} />,
            ])}
            {!shown.length && <div className="empty"><h3>{space ? 'No notes here yet' : 'No courses yet'}</h3><p>{space ? 'Type a note below, attach an image, or save one from the feed.' : 'Add a course to start keeping notes.'}</p></div>}
          </div>
          {space?.threads.length > 0 && <Composer app={app} space={space} thread={thread ?? space.threads[0]} onSent={loadEntries} />}
        </div>
      </main>
    </>
  )
}
