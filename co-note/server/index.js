import express from 'express'
import pg from 'pg'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as q from './queries.js'
import space from './space.js'
import { text, fail } from './http.js'

const { DATABASE_URL, JWT_SECRET, PORT = 3000 } = process.env
if (!DATABASE_URL || !JWT_SECRET) throw new Error('Set DATABASE_URL and JWT_SECRET')

const db = new pg.Pool({ connectionString: DATABASE_URL })
db.on('error', (e) => console.error(e.message))
await db.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))

const app = express()
app.use(express.json({ limit: '5mb' }))
app.use(express.static('public'))

const session = (res, { id, name }) => res.json({ name, token: jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' }) })

app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body ?? {}
  if (!text(name, email, password) || !email.includes('@') || password.length < 8)
    return fail(res, 400, 'Enter a name, a valid email and a password of 8+ characters')
  try {
    const { rows } = await db.query(q.addUser, [name.trim(), email.trim().toLowerCase(), await bcrypt.hash(password, 10)])
    session(res, rows[0])
  } catch (e) {
    if (e.code !== '23505') throw e
    fail(res, 409, 'That email is already registered')
  }
})

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body ?? {}
  if (!text(email, password)) return fail(res, 400, 'Enter your email and password')
  const { rows: [user] } = await db.query(q.findUser, [email.trim().toLowerCase()])
  if (!user || !(await bcrypt.compare(password, user.password))) return fail(res, 401, 'Wrong email or password')
  session(res, user)
})

app.use('/api', (req, res, next) => {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], JWT_SECRET)
    next()
  } catch {
    fail(res, 401, 'Please log in')
  }
})

app.get('/api/courses', async (req, res) => res.json((await db.query(q.courses, [req.user.id])).rows))

app.post('/api/courses', async (req, res) => {
  const { code, title, about = '' } = req.body ?? {}
  if (!text(code, title) || typeof about !== 'string') return fail(res, 400, 'Enter a course code and title')
  try {
    res.json((await db.query(q.addCourse, [req.user.id, code.trim().toUpperCase(), title.trim(), about.trim()])).rows[0])
  } catch (e) {
    if (e.code !== '23505') throw e
    fail(res, 409, 'That course code already exists')
  }
})

app.post('/api/courses/:id', async (req, res) => {
  const { title, about = '' } = req.body ?? {}
  if (!text(title) || typeof about !== 'string') return fail(res, 400, 'Enter a title')
  const { rowCount } = await db.query(q.editCourse, [req.user.id, Number(req.params.id) || 0, title.trim(), about.trim()])
  rowCount ? res.json({}) : fail(res, 403, 'Only the owner can do that')
})

app.post('/api/courses/:id/membership', async (req, res) => {
  await db.query(req.body?.join ? q.join : q.leave, [req.user.id, Number(req.params.id) || 0])
  res.json({})
})

app.delete('/api/notes/:id', async (req, res) => {
  const { rowCount } = await db.query(q.dropNote, [req.user.id, Number(req.params.id) || 0])
  rowCount ? res.json({}) : fail(res, 403, 'You cannot delete this note')
})

app.put('/api/notes/:id', async (req, res) => {
  const { topic, type, title, body } = req.body ?? {}
  if (!text(topic, type, title, body)) return fail(res, 400, 'Fill in every field')
  const { rowCount } = await db.query(q.editNote, [req.user.id, Number(req.params.id) || 0, topic, type, title, body])
  rowCount ? res.json({}) : fail(res, 403, 'You can only edit your own notes')
})

app.put('/api/comments/:id', async (req, res) => {
  const { body } = req.body ?? {}
  if (!text(body)) return fail(res, 400, 'Write a comment first')
  const { rowCount } = await db.query(q.editComment, [req.user.id, Number(req.params.id) || 0, body.trim()])
  rowCount ? res.json({}) : fail(res, 403, 'You can only edit your own comments')
})

app.delete('/api/comments/:id', async (req, res) => {
  const { rowCount } = await db.query(q.dropComment, [req.user.id, Number(req.params.id) || 0])
  rowCount ? res.json({}) : fail(res, 403, 'You cannot delete this comment')
})

app.get('/api/notes/:id/comments', async (req, res) =>
  res.json((await db.query(q.comments, [req.user.id, Number(req.params.id) || 0])).rows))

app.post('/api/comments/:id/vote', async (req, res) => {
  const id = Number(req.params.id), { value } = req.body ?? {}
  if (!id || ![-1, 0, 1].includes(value)) return fail(res, 400, 'Invalid vote')
  await db.query(value ? q.setCommentVote : q.dropCommentVote, value ? [req.user.id, id, value] : [req.user.id, id])
  res.json({})
})

app.get('/api/courses/:id/members', async (req, res) =>
  res.json((await db.query(q.members, [req.user.id, Number(req.params.id) || 0])).rows))

app.delete('/api/courses/:id/members/:user', async (req, res) => {
  await db.query(q.removeMember, [req.user.id, Number(req.params.id) || 0, Number(req.params.user) || 0])
  res.json({})
})

app.get('/api/notifications', async (req, res) => res.json((await db.query(q.notifications, [req.user.id])).rows))

app.post('/api/notes/:id/comments', async (req, res) => {
  const { body, parent } = req.body ?? {}
  if (!text(body)) return fail(res, 400, 'Write a comment first')
  const { rowCount } = await db.query(q.addComment, [req.user.id, Number(req.params.id) || 0, Number(parent) || null, body.trim()])
  rowCount ? res.json({}) : fail(res, 400, 'Invalid reply')
})

app.get('/api/notes', async (req, res) =>
  res.json((await db.query(q.feed(req.query.sort), [req.user.id, Number(req.query.course) || null])).rows))

app.post('/api/notes', async (req, res) => {
  const { course, topic, type, title, body } = req.body ?? {}
  if (!Number(course) || !text(topic, type, title, body)) return fail(res, 400, 'Fill in every field')
  res.json((await db.query(q.addNote, [req.user.id, Number(course), topic, type, title, body])).rows[0])
})

app.post('/api/notes/:id/vote', async (req, res) => {
  const id = Number(req.params.id), { value } = req.body ?? {}
  if (!id || ![-1, 0, 1].includes(value)) return fail(res, 400, 'Invalid vote')
  await db.query(value ? q.setVote : q.dropVote, value ? [req.user.id, id, value] : [req.user.id, id])
  res.json({})
})

app.use('/api', space(db))
app.use('/api', (req, res) => fail(res, 404, 'Not found'))
app.use((req, res) => res.sendFile(resolve('public/index.html')))
app.use((e, req, res, next) => {
  console.error(e.message)
  fail(res, 500, 'Something went wrong, please try again')
})

app.listen(PORT, () => console.log(`Co-Note running on http://localhost:${PORT}`))
