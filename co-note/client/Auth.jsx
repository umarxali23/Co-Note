import { useState } from 'react'
import { api, fields } from './api.js'
import { Icon } from './ui.jsx'

export default function Auth({ onLogin }) {
  const [isNew, setNew] = useState(false)
  const [error, setError] = useState('')
  const submit = (e) => api(isNew ? '/register' : '/login', fields(e)).then(onLogin, (x) => setError(x.message))
  const tab = (value, label) => <button type="button" className={isNew === value ? 'on' : ''} onClick={() => { setNew(value); setError('') }}>{label}</button>
  const field = (label, props) => <label className="field"><b>{label}</b><input required {...props} /></label>
  return (
    <div className="login-wrap">
      <form className="card login" onSubmit={submit}>
        <div className="logo"><Icon name="book" /><span>Co-Note</span></div>
        <h1>{isNew ? 'Create your account' : 'Welcome back'}</h1>
        <p className="lede">Share notes with your course and keep the best ones in your own space.</p>
        <div className="seg">{tab(false, 'Log in')}{tab(true, 'Create account')}</div>
        {isNew && field('Name', { name: 'name', placeholder: 'Your name' })}
        {field('University email', { name: 'email', type: 'email', placeholder: 'you@university.edu' })}
        {field('Password', { name: 'password', type: 'password', placeholder: isNew ? 'At least 8 characters' : 'Your password', minLength: isNew ? 8 : undefined })}
        <div className="err" role="alert">{error}</div>
        <button className="btn btn-maroon btn-block">{isNew ? 'Create account' : 'Log in'}</button>
      </form>
    </div>
  )
}
