import { useEffect, useState } from 'react'
import { api, fields } from './api.js'
import { go, coursePath, matches } from './router.js'
import { Icon, Avatar, Modal, types, plural } from './ui.jsx'

const field = (label, input) => <label className="mfield"><b>{label}</b>{input}</label>

const Actions = ({ onClose, label }) => (
  <div className="mact"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-maroon">{label}</button></div>
)

function CreateNote({ app, course, onClose }) {
  const submit = (e) => api('/notes', fields(e)).then(() => { onClose(); app.reload() }, app.fail)
  return (
    <Modal title="Create a Note" sub="Share something useful with your course." onClose={onClose}>
      <form onSubmit={submit}>
        <div className="two">
          {field('Course', <select name="course" defaultValue={course?.id}>{app.joined.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>)}
          {field('Type', <select name="type">{types.map((t) => <option key={t}>{t}</option>)}</select>)}
        </div>
        {field('Topic', <input name="topic" placeholder="e.g. Integration" required />)}
        {field('Title', <input name="title" placeholder="Give your note a clear title" required />)}
        {field('Note', <textarea name="body" rows="5" placeholder="Write your explanation, summary or question..." required />)}
        <Actions onClose={onClose} label="Post note" />
      </form>
    </Modal>
  )
}

function EditNote({ app, note, onClose }) {
  const submit = (e) => api(`/notes/${note.id}`, fields(e), 'PUT').then(() => { onClose(); app.reload() }, app.fail)
  return (
    <Modal title="Edit note" sub={'Changes are visible to everyone in ' + note.course} onClose={onClose}>
      <form onSubmit={submit}>
        {field('Type', <select name="type" defaultValue={note.type}>{types.map((t) => <option key={t}>{t}</option>)}</select>)}
        {field('Topic', <input name="topic" defaultValue={note.topic} required />)}
        {field('Title', <input name="title" defaultValue={note.title} required />)}
        {field('Note', <textarea name="body" rows="5" defaultValue={note.body} required />)}
        <Actions onClose={onClose} label="Save" />
      </form>
    </Modal>
  )
}

function Explore({ app, onClose }) {
  const [search, setSearch] = useState('')
  const found = app.courses.filter((c) => matches(c, search))
  return (
    <Modal title="Explore workspaces" sub="Search for a course and join it to see its notes in your feed." onClose={onClose}>
      <div className="mfield"><input type="search" placeholder="Search by course name or code" value={search} onChange={(e) => setSearch(e.target.value)} autoFocus /></div>
      {found.map((c) => (
        <div className="wsrow" key={c.id}>
          <button className="plain t" onClick={() => { onClose(); go(coursePath(c.code)) }}><b>{c.title}</b><span className="muted small">c/{c.code} · {plural(c.members, 'member')}</span></button>
          {!c.owner && <button className={c.joined ? 'btn joined' : 'btn btn-violet'} onClick={() => app.toggleJoin(c)}>{c.joined && <Icon name="check" />}{c.joined ? 'Joined' : 'Join'}</button>}
        </div>
      ))}
      {!found.length && <p className="muted">No course found.</p>}
      <div className="mact"><button className="btn btn-ghost" onClick={() => app.open({ type: 'course' })}>Create a course</button><button className="btn btn-maroon" onClick={onClose}>Done</button></div>
    </Modal>
  )
}

function CreateCourse({ app, onClose }) {
  const submit = (e) => {
    const data = fields(e)
    api('/courses', data).then(() => app.reload()).then(() => { onClose(); go(coursePath(data.code.trim().toUpperCase())) }, app.fail)
  }
  return (
    <Modal title="Create a course" sub="You will be the owner of this workspace." onClose={onClose}>
      <form onSubmit={submit}>
        {field('Course code', <input name="code" placeholder="e.g. MATH-101" required />)}
        {field('Course name', <input name="title" placeholder="e.g. Calculus II" required />)}
        {field('About', <textarea name="about" rows="3" />)}
        <Actions onClose={onClose} label="Create course" />
      </form>
    </Modal>
  )
}

function Invite({ app, course, onClose }) {
  const link = location.origin + coursePath(course.code)
  const copy = () => Promise.resolve().then(() => navigator.clipboard.writeText(link)).then(() => { app.say('Link copied'); onClose() }, () => app.say('Copy failed, select the link and copy it'))
  return (
    <Modal title="Invite to this course" sub={course.title + ' · anyone with an account can open this link and join'} onClose={onClose}>
      {field('Course link', <input readOnly value={link} autoFocus onFocus={(e) => e.target.select()} />)}
      <div className="mact"><button type="button" className="btn btn-ghost" onClick={onClose}>Close</button><button type="button" className="btn btn-maroon" onClick={copy}>Copy link</button></div>
    </Modal>
  )
}

function InviteSpace({ app, space, onClose }) {
  const link = location.origin + '/space?join=' + space.code
  const copy = (value, what) => Promise.resolve().then(() => navigator.clipboard.writeText(value)).then(() => { app.say(what + ' copied'); onClose() }, () => app.say('Copy failed, select the text and copy it'))
  return (
    <Modal title="Invite to this space" sub={space.name + ' · people who join can read and add notes here'} onClose={onClose}>
      {field('Join code', <input readOnly value={space.code} autoFocus onFocus={(e) => e.target.select()} />)}
      {field('Join link', <input readOnly value={link} onFocus={(e) => e.target.select()} />)}
      <div className="mact"><button type="button" className="btn btn-ghost" onClick={() => copy(space.code, 'Code')}>Copy code</button><button type="button" className="btn btn-maroon" onClick={() => copy(link, 'Link')}>Copy link</button></div>
    </Modal>
  )
}

function JoinSpace({ app, code = '', onJoined, onClose }) {
  const submit = (e) => api('/spaces/join', fields(e)).then((s) => { onClose(); onJoined(s.id) }, app.fail)
  return (
    <Modal title="Join a Space" sub="Enter the code you were given by the space owner." onClose={onClose}>
      <form onSubmit={submit}>
        {field('Join code', <input name="code" defaultValue={code} placeholder="e.g. 3F9A1C2B" required autoFocus />)}
        <Actions onClose={onClose} label="Join" />
      </form>
    </Modal>
  )
}

function Manage({ app, course, onClose }) {
  const [members, setMembers] = useState([])
  const load = () => api(`/courses/${course.id}/members`).then(setMembers, app.fail)
  useEffect(() => { load() }, [])
  const save = (e) => api(`/courses/${course.id}`, fields(e)).then(() => { onClose(); app.reload() }, app.fail)
  const remove = (m) => api(`/courses/${course.id}/members/${m.id}`, undefined, 'DELETE').then(() => { load(); app.reload() }, app.fail)
  return (
    <Modal title="Manage workspace" sub={course.title + ' · details and members'} onClose={onClose}>
      <form onSubmit={save}>
        {field('Course name', <input name="title" defaultValue={course.title} required />)}
        {field('About', <textarea name="about" rows="3" defaultValue={course.about} />)}
        {members.map((m) => (
          <div className="mem" key={m.id}>
            <Avatar small /><span className="nm">u/{m.name}</span><span className="role">{m.owner ? 'Owner' : 'Member'}</span>
            {!m.owner && <button type="button" className="btn btn-ghost" onClick={() => remove(m)}>Remove</button>}
          </div>
        ))}
        <Actions onClose={onClose} label="Save" />
      </form>
    </Modal>
  )
}

function SaveTo({ app, note, onClose }) {
  const [spaces, setSpaces] = useState()
  const [picked, setPicked] = useState()
  useEffect(() => { api('/spaces').then((s) => { setSpaces(s); setPicked(s[0]?.id ?? 'new') }, app.fail) }, [])
  const space = spaces?.find((s) => s.id === picked)
  const best = space?.threads.find((t) => t.name.toLowerCase() === note.topic.toLowerCase()) ?? space?.threads[0]
  const submit = async (e) => {
    const { thread, name } = fields(e)
    try {
      const target = picked === 'new' ? (await api('/spaces', { name })).thread : thread
      if (!target) throw new Error('Add a thread to this course in My Space first')
      await api(`/threads/${target}/save`, { note: note.id })
      onClose()
      app.say('Saved to My Space')
      app.reload()
    } catch (x) {
      app.fail(x)
    }
  }
  const row = (id, label) => <button type="button" key={id} className={picked === id ? 'mrow on' : 'mrow'} onClick={() => setPicked(id)}><span className="radio" />{label}</button>
  return (
    <Modal title="Save to My Space" sub="Choose a course" onClose={onClose}>
      <form onSubmit={submit}>
        {spaces?.map((s) => row(s.id, s.name))}
        {row('new', 'New course')}
        {picked === 'new' && <div className="mfield"><input name="name" placeholder="New course name" defaultValue={app.courses.find((c) => c.code === note.course)?.title} required /></div>}
        {space && field('Thread', <select key={space.id} name="thread" defaultValue={best?.id}>{space.threads.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>)}
        <Actions onClose={onClose} label="Save" />
      </form>
    </Modal>
  )
}

function Name({ title, label, value, onSave, onClose }) {
  const submit = (e) => onSave(fields(e).name).then(onClose)
  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit}>
        {field(label, <input name="name" defaultValue={value} required autoFocus />)}
        <Actions onClose={onClose} label="Save" />
      </form>
    </Modal>
  )
}

const views = { note: CreateNote, explore: Explore, course: CreateCourse, manage: Manage, invite: Invite, invitespace: InviteSpace, joinspace: JoinSpace, edit: EditNote, save: SaveTo, name: Name }

export default function Modals({ app, modal, onClose }) {
  if (!modal) return null
  const View = views[modal.type]
  return <View {...modal} app={app} onClose={onClose} />
}
