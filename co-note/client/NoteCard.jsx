import { go, coursePath, topicPath } from './router.js'
import { Icon, Avatar, Votes, More, ago, plural } from './ui.jsx'

export const Chips = ({ app, note }) => (
  <div className="nhead">
    <button className="chip" onClick={(e) => { e.stopPropagation(); go(coursePath(note.course)) }}>{app.courses.find((c) => c.code === note.course)?.title ?? note.course}</button>
    <button className="chip topic" onClick={(e) => { e.stopPropagation(); go(topicPath(note.course, note.topic)) }}>{note.topic}</button>
    <span className="chip type">{note.type}</span>
    {note.removable && <More className="icon-btn more">{note.own && <button onClick={() => app.open({ type: 'edit', note })}>Edit note</button>}<button className="danger" onClick={() => app.remove(note)}>Delete note</button></More>}
  </div>
)

export const SaveButton = ({ app, note }) => (
  <button className={note.saved ? 'mlink saved' : 'mlink'} onClick={(e) => { e.stopPropagation(); app.open({ type: 'save', note }) }}>
    <Icon name="bookmark" />{note.saved ? 'Saved' : 'Save to...'}
  </button>
)

export default function NoteCard({ app, note }) {
  const open = () => go('/note/' + note.id)
  return (
    <article className="card note" onClick={open}>
      <Votes item={note} onVote={app.vote} />
      <div className="nbody">
        <Chips app={app} note={note} />
        <h3 className="ntitle"><a href={'/note/' + note.id} onClick={(e) => e.preventDefault()}>{note.title}</a></h3>
        <p className="nsum">{note.body}</p>
        <div className="nmeta">
          <span className="by"><Avatar small /><span>u/{note.author} <span className="muted">· {ago(note.created_at)}</span></span></span>
          <span className="sp" />
          <button className="mlink" onClick={open}><Icon name="message" />{plural(note.replies, 'Comment')}</button>
          <SaveButton app={app} note={note} />
        </div>
      </div>
    </article>
  )
}
