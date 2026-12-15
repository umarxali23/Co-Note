import { Router } from 'express'
import * as q from './spaceQueries.js'
import { text, fail } from './http.js'

const image = /^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/
const types = {
  pdf: 'application/pdf', doc: 'application/msword', txt: 'text/plain', csv: 'text/csv', zip: 'application/zip',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}
const maxFile = 3000000

export default function space(db) {
  const router = Router()
  const run = async (req, res, sql, ...args) => {
    const { rows, rowCount } = await db.query(sql, [req.user.id, ...args])
    rowCount ? res.json(rows[0] ?? {}) : fail(res, 404, 'That could not be done')
  }
  const id = (req) => Number(req.params.id) || 0
  const named = (sql, ...args) => (req, res) =>
    text(req.body?.name) ? run(req, res, sql, ...args.map((f) => f(req)), req.body.name.trim()) : fail(res, 400, 'Enter a name')

  router.post('/spaces/join', async (req, res) => {
    const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : ''
    const found = code && (await db.query(q.findSpace, [code])).rows[0]
    if (!found) return fail(res, 404, 'No space has that code')
    if (found.user_id !== req.user.id) await db.query(q.joinSpace, [req.user.id, found.id])
    res.json({ id: found.id })
  })
  router.delete('/spaces/:id/membership', (req, res) => run(req, res, q.leaveSpace, id(req)))
  router.get('/spaces', async (req, res) => res.json((await db.query(q.spaces, [req.user.id])).rows))
  router.post('/spaces', named(q.addSpace))
  router.delete('/spaces/:id', (req, res) => run(req, res, q.dropSpace, id(req)))
  router.post('/spaces/:id/threads', named(q.addThread, id))
  router.delete('/threads/:id', (req, res) => run(req, res, q.dropThread, id(req)))
  router.put('/spaces/:id', named(q.renameSpace, id))
  router.put('/threads/:id', named(q.renameThread, id))
  router.get('/spaces/:id/entries', async (req, res) => res.json((await db.query(q.entries, [req.user.id, id(req)])).rows))

  router.post('/threads/:id/entries', (req, res) => {
    const { body = '', image: data = null, file = null } = req.body ?? {}
    if (typeof body !== 'string' || (!body.trim() && !data && !file)) return fail(res, 400, 'Type a note or attach a file')
    if (data && (typeof data !== 'string' || data.length > 1400000 || !image.test(data)))
      return fail(res, 400, 'Use a PNG, JPG, GIF or WEBP image under 1 MB')
    if (!file) return run(req, res, q.addEntry, id(req), body.trim(), data, null, null, null, null)
    const name = typeof file.name === 'string' ? file.name.replace(/[\\/\r\n"]/g, '_').slice(-120) : ''
    const mime = types[name.split('.').pop().toLowerCase()]
    if (data || !mime || typeof file.data !== 'string' || !/^[A-Za-z0-9+/=]+$/.test(file.data))
      return fail(res, 400, 'Attach one PDF, Word, PowerPoint, Excel, text, CSV or ZIP file')
    const bytes = Buffer.from(file.data, 'base64')
    if (!bytes.length || bytes.length > maxFile) return fail(res, 400, 'Files must be under 3 MB')
    return run(req, res, q.addEntry, id(req), body.trim(), null, name, mime, bytes.length, bytes)
  })

  router.get('/entries/:id/file', async (req, res) => {
    const { rows: [f] } = await db.query(q.fileOf, [req.user.id, id(req)])
    if (!f) return fail(res, 404, 'File not found')
    res.set({
      'Content-Type': f.file_mime,
      'Content-Disposition': `attachment; filename="download"; filename*=UTF-8''${encodeURIComponent(f.file_name)}`,
      'X-Content-Type-Options': 'nosniff',
    })
    res.send(f.file_data)
  })
  router.post('/threads/:id/save', (req, res) => run(req, res, q.saveNote, id(req), Number(req.body?.note) || 0))
  router.put('/entries/:id', (req, res) =>
    typeof req.body?.body === 'string' ? run(req, res, q.editEntry, id(req), req.body.body.trim()) : fail(res, 400, 'Write something'))
  router.delete('/entries/:id', (req, res) => run(req, res, q.dropEntry, id(req)))
  return router
}
