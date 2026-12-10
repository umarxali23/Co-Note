import { useState } from 'react'
import { api, fields } from './api.js'

export default function Auth({ onLogin }) {
  const [isNew, setNew] = useState(false)
  const [error, setError] = useState('')
  const submit = (e) => api(isNew ? '/register' : '/login', fields(e)).then(onLogin, (x) => setError(x.message))
  return (
    <form className="auth" onSubmit={submit}>
      <h2>Co-Note</h2>
      {isNew && <input name="name" placeholder="Name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength="6" required />
      {error && <p className="error">{error}</p>}
      <button className="main">{isNew ? 'Create account' : 'Log in'}</button>
      <button type="button" onClick={() => { setNew(!isNew); setError('') }}>
        {isNew ? 'I already have an account' : 'Create an account'}
      </button>
    </form>
  )
}
