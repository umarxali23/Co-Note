import { Router } from 'express'
import * as q from './spaceQueries.js'
import { text, fail } from './http.js'

const image = /^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/

export default function space(db) {
  const router = Router()
  const run = async (req, res, sql, ...args) => {
    const { rows, rowCount } = await db.query(sql, [req.user.id, ...args])
    rowCount ? res.json(rows[0] ?? {}) : fail(res, 404, 'That could not be done')
  }
  const id = (req) => Number(req.params.id) || 0
  const named = (sql, ...args) => (req, res) =>
    text(req.body?.name) ? run(req, res, sql, ...args.map((f) => f(req)), req.body.name.trim()) : fail(res, 400, 'Enter a name')

  router.get('/spaces', async (req, res) => res.json((await db.query(q.spaces, [req.user.id])).rows))
  router.post('/spaces', named(q.addSpace))
  router.delete('/spaces/:id', (req, res) => run(req, res, q.dropSpace, id(req)))
  router.post('/spaces/:id/threads', named(q.addThread, id))
  router.delete('/threads/:id', (req, res) => run(req, res, q.dropThread, id(req)))
  router.put('/spaces/:id', named(q.renameSpace, id))
  router.put('/threads/:id', named(q.renameThread, id))
  router.get('/spaces/:id/entries', async (req, res) => res.json((await db.query(q.entries, [req.user.id, id(req)])).rows))

  router.post('/threads/:id/entries', (req, res) => {
    const { body = '', image: data = null } = req.body ?? {}
    if (typeof body !== 'string' || (!body.trim() && !data)) return fail(res, 400, 'Type a note or attach an image')
    if (data && (typeof data !== 'string' || data.length > 1400000 || !image.test(data)))
      return fail(res, 400, 'Use a PNG, JPG, GIF or WEBP image under 1 MB')
    return run(req, res, q.addEntry, id(req), body.trim(), data)
  })

  router.post('/threads/:id/save', (req, res) => run(req, res, q.saveNote, id(req), Number(req.body?.note) || 0))
  router.put('/entries/:id', (req, res) =>
    typeof req.body?.body === 'string' ? run(req, res, q.editEntry, id(req), req.body.body.trim()) : fail(res, 400, 'Write something'))
  router.delete('/entries/:id', (req, res) => run(req, res, q.dropEntry, id(req)))
  return router
}
