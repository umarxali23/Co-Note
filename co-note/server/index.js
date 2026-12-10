import express from 'express'
import pg from 'pg'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as q from './queries.js'

const { DATABASE_URL, JWT_SECRET, PORT = 3000 } = process.env
if (!DATABASE_URL || !JWT_SECRET) throw new Error('Set DATABASE_URL and JWT_SECRET')

const db = new pg.Pool({ connectionString: DATABASE_URL })
db.on('error', (e) => console.error(e.message))
await db.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))

const app = express()
app.use(express.json())
app.use(express.static('public'))

const text = (...v) => v.every((x) => typeof x === 'string' && x.trim())
const fail = (res, code, error) => res.status(code).json({ error })
const session = (res, { id, name }) => res.json({ name, token: jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' }) })

app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body ?? {}
  if (!text(name, email, password) || !email.includes('@') || password.length < 6)
    return fail(res, 400, 'Enter a name, a valid email and a password of 6+ characters')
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

app.get('/api/courses', async (req, res) => res.json((await db.query(q.courses)).rows))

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

app.use('/api', (req, res) => fail(res, 404, 'Not found'))
app.use((req, res) => res.sendFile(resolve('public/index.html')))
app.use((e, req, res, next) => {
  console.error(e.message)
  fail(res, 500, 'Something went wrong, please try again')
})

app.listen(PORT, () => console.log(`Co-Note running on http://localhost:${PORT}`))
