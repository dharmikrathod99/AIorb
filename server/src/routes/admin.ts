import { Router } from 'express'
import crypto from 'node:crypto'
import { getDb } from '../db/index.js'

const router = Router()

const ADMIN_PASS = process.env.ADMIN_PASSWORD || 'drk@644799'

function ensureOrbTables() {
  const db = getDb()
  try {
    db.exec('ALTER TABLE users ADD COLUMN paused INTEGER NOT NULL DEFAULT 0')
  } catch {
    // Column already exists
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS orb_requests (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      orb_code TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    )
  `)
}

// Public: user submits email to request an Orb-Code
router.post('/request-orb-code', (req, res) => {
  ensureOrbTables()
  const email = String(req.body?.email || '').trim().toLowerCase()
  if (!email || !email.includes('@')) {
    res.status(400).json({ error: 'Valid email is required' })
    return
  }

  const db = getDb()
  const existing = db
    .prepare('SELECT orb_code, verified FROM orb_requests WHERE email = ?')
    .get(email) as { orb_code: string; verified: number } | undefined

  if (existing) {
    res.json({
      requested: true,
      message: 'AIOrb team will send your Orb-Code to your registered email.',
    })
    return
  }

  const code = `ORB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
  db.prepare(
    'INSERT INTO orb_requests (id, email, orb_code, verified, created_at) VALUES (?, ?, ?, 0, ?)'
  ).run(crypto.randomUUID(), email, code, Date.now())

  res.json({
    requested: true,
    message: 'AIOrb team will send your Orb-Code to your registered email.',
  })
})

// Public: verify user's Orb-Code
router.post('/verify-orb-code', (req, res) => {
  ensureOrbTables()
  const email = String(req.body?.email || '').trim().toLowerCase()
  const orbCode = String(req.body?.orbCode || '').trim().toUpperCase()

  const db = getDb()
  const row = db
    .prepare('SELECT orb_code FROM orb_requests WHERE email = ?')
    .get(email) as { orb_code: string } | undefined

  if (!row || row.orb_code !== orbCode) {
    res.status(401).json({ error: 'Invalid Orb-Code. Please check your email.' })
    return
  }

  db.prepare('UPDATE orb_requests SET verified = 1 WHERE email = ?').run(email)
  res.json({ verified: true })
})

router.use((req, res, next) => {
  const pass = req.headers['x-admin-password']
  if (pass !== ADMIN_PASS) {
    res.status(401).json({ error: 'Unauthorized: Invalid admin password' })
    return
  }
  next()
})

router.get('/requests', (_req, res) => {
  ensureOrbTables()
  const db = getDb()
  const rows = db
    .prepare(
      'SELECT id, email, orb_code, verified, created_at FROM orb_requests ORDER BY created_at DESC'
    )
    .all()
  res.json({ requests: rows })
})

router.get('/users', (_req, res) => {
  ensureOrbTables()
  const db = getDb()
  const rows = db
    .prepare(
      'SELECT id, email, created_at, paused FROM users ORDER BY created_at DESC'
    )
    .all()
  res.json({ users: rows })
})

router.post('/users/:id/pause', (req, res) => {
  ensureOrbTables()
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
