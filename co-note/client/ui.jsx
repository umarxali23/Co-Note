import { useState } from 'react'

export const Icon = ({ name, fill }) => <svg className={fill ? 'ic fill' : 'ic'} aria-hidden="true"><use href={'#i-' + name} /></svg>

export const Avatar = ({ small }) => (
  <span className={small ? 'avatar sm' : 'avatar'} aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#i-person" /></svg></span>
)

export const types = ['Summary', 'Explanation', 'Revision', 'Question']

export function ago(date) {
  const minutes = Math.floor((Date.now() - new Date(date)) / 60000)
  if (minutes < 1) return 'just now'
  const [n, unit] = minutes < 60 ? [minutes, 'minute'] : minutes < 1440 ? [Math.floor(minutes / 60), 'hour'] : [Math.floor(minutes / 1440), 'day']
  return `${n} ${unit}${n > 1 ? 's' : ''} ago`
}

export const size = (n) => (n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1024 / 1024).toFixed(1) + ' MB')

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

export const score = (list) => list.slice().sort((a, b) => b.score - a.score)

export function Menu({ label, button, className = 'icon-btn', wide, onOpen, children }) {
  const [open, setOpen] = useState(false)
  const placed = className.endsWith(' more')
  return (
    <span className={placed ? 'pop more' : 'pop'} onClick={(e) => e.stopPropagation()} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" className={className.replace(' more', '')} aria-label={label} onClick={(e) => { e.currentTarget.focus(); setOpen(!open); if (!open) onOpen?.() }}>{button}</button>
      {open && <div className={wide ? 'menu notif' : 'menu'} tabIndex="-1" onClick={() => setOpen(false)}>{children}</div>}
    </span>
  )
}

export const More = (props) => <Menu label="More options" button={<Icon name="dots" />} {...props} />

export function Modal({ title, sub, onClose, children }) {
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-label={title}>
        <h2>{title}</h2>
        <p className="sub">{sub}</p>
        {children}
      </div>
    </div>
  )
}

export function Votes({ item, onVote }) {
  const button = (v, kind, name) => (
    <button type="button" className={`vbtn ${kind} ${item.mine === v ? 'on' : ''}`} aria-label={name}
      onClick={(e) => { e.stopPropagation(); onVote(item, item.mine === v ? 0 : v) }}><Icon name={kind} /></button>
  )
  return (
    <div className="votes">
      {button(1, 'up', 'Upvote')}
      <span className={'vcount ' + (item.mine === 1 ? 'up' : item.mine === -1 ? 'dn' : '')}>{item.score}</span>
      {button(-1, 'dn', 'Downvote')}
    </div>
  )
}
