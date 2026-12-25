import { Router } from 'express'
import { getDb } from '../db/index.js'

const router = Router()

const ADMIN_PASS = process.env.ADMIN_PASSWORD || 'drk@644799'

router.use((req, res, next) => {
  const pass = req.headers['x-admin-password']
  if (pass !== ADMIN_PASS) {
    res.status(401).json({ error: 'Unauthorized: Invalid admin password' })
    return
  }
  next()
})

function ensurePausedColumn() {
  const db = getDb()
  try {
    db.exec('ALTER TABLE users ADD COLUMN paused INTEGER NOT NULL DEFAULT 0')
  } catch {
    // Column already exists
  }
}

router.get('/users', (_req, res) => {
  ensurePausedColumn()
  const db = getDb()
  const rows = db
    .prepare(
      'SELECT id, email, created_at, paused FROM users ORDER BY created_at DESC'
    )
    .all()
  res.json({ users: rows })
})

router.post('/users/:id/pause', (req, res) => {
  ensurePausedColumn()
  const db = getDb()
  const { id } = req.params
  const user = db
    .prepare('SELECT id, paused FROM users WHERE id = ?')
    .get(id) as { id: string; paused: number } | undefined

  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }

  const nextPaused = user.paused ? 0 : 1
  db.prepare('UPDATE users SET paused = ? WHERE id = ?').run(nextPaused, id)
  res.json({ id, paused: Boolean(nextPaused) })
})

router.delete('/users/:id', (req, res) => {
  const db = getDb()
  const { id } = req.params
  const info = db.prepare('DELETE FROM users WHERE id = ?').run(id)
  if (info.changes === 0) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ kicked: true, id })
})

export default router
