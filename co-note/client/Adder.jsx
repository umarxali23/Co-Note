import { fields } from './api.js'

export default function Adder({ label, onAdd }) {
  const submit = (e) => {
    const { name } = fields(e), form = e.target
    onAdd(name).then(() => form.reset())
  }
  return <form onSubmit={submit}><input name="name" placeholder={label} required /></form>
}
