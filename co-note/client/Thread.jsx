import { useEffect, useState } from 'react'
import { api, fields, readImage } from './api.js'
import Entry from './Entry.jsx'

export default function Thread({ id, onOpen }) {
  const [list, setList] = useState([])
  const [error, setError] = useState('')
  const show = (x) => setError(x.message)
  const load = () => api(`/threads/${id}/entries`).then((rows) => { setList(rows); setError('') }, show)
  useEffect(() => { load() }, [])
  const send = async (e) => {
    const { body, file } = fields(e), form = e.target
    if (file.size > 1000000) return setError('Images must be under 1 MB')
    const image = file.size ? await readImage(file) : null
    api(`/threads/${id}/entries`, { body, image }).then(() => { form.reset(); load() }, show)
  }
  return (
    <>
      {list.map((x) => <Entry key={x.id} entry={x} onChange={load} onError={show} onOpen={onOpen} />)}
      {!list.length && <p className="muted">Nothing here yet.</p>}
      {error && <p className="error">{error}</p>}
      <form onSubmit={send}>
        <textarea name="body" placeholder="Type a note" rows="3" />
        <input name="file" type="file" accept="image/png,image/jpeg,image/gif,image/webp" />
        <button className="main">Send</button>
      </form>
    </>
  )
}
