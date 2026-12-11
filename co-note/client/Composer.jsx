import { useState } from 'react'
import { api, readImage } from './api.js'
import { Icon } from './ui.jsx'

export default function Composer({ app, space, thread, onSent }) {
  const [body, setBody] = useState('')
  const [image, setImage] = useState()
  const attach = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 1000000) return app.say('Images must be under 1 MB')
    setImage({ name: file.name, data: await readImage(file) })
  }
  const send = (e) => {
    e?.preventDefault()
    if (body.trim() || image) api(`/threads/${thread.id}/entries`, { body, image: image?.data }).then(() => { setBody(''); setImage(); onSent() }, app.fail)
  }
  return (
    <form className="composer" onSubmit={send}>
      {image && <div className="preview"><img src={image.data} alt="Image to attach" /><span className="nm">{image.name}</span><button type="button" className="icon-btn" aria-label="Remove image" onClick={() => setImage()}><Icon name="x" /></button></div>}
      <div className="row">
        <label className="attach"><Icon name="image" />Image<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden onChange={attach} /></label>
        <textarea rows="1" aria-label="Add a note" placeholder={`Add a note to ${space.name} # ${thread.name}...`} value={body} onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send(e)} />
        <button className="btn btn-maroon">Add</button>
      </div>
    </form>
  )
}
