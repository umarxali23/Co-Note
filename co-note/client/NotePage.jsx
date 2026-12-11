import { go, coursePath } from './router.js'
import Comments from './Comments.jsx'
import { Chips, SaveButton } from './NoteCard.jsx'
import { Icon, Avatar, Votes, ago, plural, score } from './ui.jsx'

export default function NotePage({ app, note }) {
  if (!app.notes) return null
  if (!note) return <div className="card empty"><h3>Note not found</h3><button className="btn btn-violet" onClick={() => go('/')}>Back to Feed</button></div>
  const course = app.courses.find((c) => c.code === note.course)
  const related = score(app.notes.filter((n) => n.course === note.course && n.id !== note.id)).slice(0, 3)
  return (
    <div className="wrap">
      <div className="col">
        <div><button className="back plain" onClick={() => go('/')}><Icon name="left" />Back to Feed</button></div>
        <article className="card post">
          <Votes item={note} onVote={app.vote} />
          <div className="nbody">
            <Chips app={app} note={note} />
            <h1>{note.title}</h1>
            <div className="byline"><Avatar small /><span><b>u/{note.author}</b> · {ago(note.created_at)}</span></div>
            <div className="prose">{note.body.split('\n').filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}</div>
            <div className="acts"><span className="mlink"><Icon name="message" />{plural(note.replies, 'Comment')}</span><SaveButton app={app} note={note} /></div>
          </div>
        </article>
        <Comments key={note.id} app={app} note={note.id} />
      </div>
      <aside className="col-side note-side">
        <section className="panel">
          <h2>Course</h2><p><b>{course.title}</b></p><p className="muted">{plural(course.members, 'member')}</p>
          <button className="btn btn-violet btn-block" onClick={() => go(coursePath(course.code))}>View Workspace</button>
        </section>
        <section className="panel">
          <h2>Related Notes</h2>
          {related.map((r) => <button key={r.id} className="related" onClick={() => go('/note/' + r.id)}><Icon name="file" /><span className="t">{r.title}</span><span className="v"><Icon name="up" fill />{r.score}</span></button>)}
          {!related.length && <p className="muted">No related notes yet.</p>}
        </section>
      </aside>
    </div>
  )
}
