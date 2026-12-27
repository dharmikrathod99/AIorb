import { Router } from 'express'
import crypto from 'node:crypto'
import { getDb } from '../db/index.js'
import { connectMongo } from '../db/mongo.js'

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
router.post('/request-orb-code', async (req, res) => {
  ensureOrbTables()
  const email = String(req.body?.email || '').trim().toLowerCase()
  if (!email || !email.includes('@')) {
    res.status(400).json({ error: 'Valid email is required' })
    return
  }

  const code = `ORB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
  const mongo = await connectMongo()
  if (mongo) {
    const existing = await mongo.collection('orb_requests').findOne({ email })
    if (!existing) {
      await mongo.collection('orb_requests').insertOne({
        id: crypto.randomUUID(),
        email,
        orb_code: code,
        verified: 0,
        created_at: Date.now(),
      })
    }
  }

  const db = getDb()
  const existing = db
    .prepare('SELECT orb_code, verified FROM orb_requests WHERE email = ?')
    .get(email) as { orb_code: string; verified: number } | undefined

  if (!existing) {
    db.prepare(
      'INSERT INTO orb_requests (id, email, orb_code, verified, created_at) VALUES (?, ?, ?, 0, ?)'
    ).run(crypto.randomUUID(), email, code, Date.now())
  }

  res.json({
    requested: true,
    message: 'AIOrb team will send your Orb-Code to your registered email.',
  })
})

// Public: verify user's Orb-Code
router.post('/verify-orb-code', async (req, res) => {
  ensureOrbTables()
  const email = String(req.body?.email || '').trim().toLowerCase()
  const orbCode = String(req.body?.orbCode || '').trim().toUpperCase()

  const mongo = await connectMongo()
  if (mongo) {
    const doc = await mongo.collection('orb_requests').findOne({ email })
    if (!doc || doc.orb_code !== orbCode) {
      res.status(401).json({ error: 'Invalid Orb-Code. Please check your email.' })
      return
    }
    await mongo.collection('orb_requests').updateOne({ email }, { $set: { verified: 1 } })
    res.json({ verified: true })
    return
  }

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

router.get('/requests', async (_req, res) => {
  ensureOrbTables()
  const db = getDb()
  const sqliteRows = db
    .prepare(
      'SELECT id, email, orb_code, verified, created_at FROM orb_requests ORDER BY created_at DESC'
    )
    .all() as Array<{ email: string }>

  const mongo = await connectMongo()
  if (mongo) {
    const mongoRows = await mongo
      .collection('orb_requests')
      .find({})
      .sort({ created_at: -1 })
      .toArray()
    if (mongoRows.length > 0) {
      res.json({ requests: mongoRows })
      return
    }
  }
  res.json({ requests: sqliteRows })
})

router.get('/users', async (_req, res) => {
  ensureOrbTables()
  const db = getDb()
  const sqliteRows = db
    .prepare(
      'SELECT id, email, created_at, paused FROM users ORDER BY created_at DESC'
    )
    .all() as Array<{ email: string }>

  const mongo = await connectMongo()
  if (mongo) {
    const mongoRows = await mongo
      .collection('users')
      .find({}, { projection: { password_hash: 0 } })
      .sort({ created_at: -1 })
      .toArray()
    if (mongoRows.length > 0) {
      res.json({ users: mongoRows })
      return
    }
  }
  res.json({ users: sqliteRows })
})

router.post('/users/:id/pause', async (req, res) => {
  const { id } = req.params
  const mongo = await connectMongo()
  if (mongo) {
    const u = await mongo.collection('users').findOne({ id })
    if (!u) {
      res.status(404).json({ error: 'User not found' })
      return
    }
    const nextPaused = u.paused ? 0 : 1
    await mongo.collection('users').updateOne({ id }, { $set: { paused: nextPaused } })
    res.json({ id, paused: Boolean(nextPaused) })
    return
  }
  ensureOrbTables()
  const db = getDb()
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

router.delete('/users/:id', async (req, res) => {
  const { id } = req.params
  const mongo = await connectMongo()
  if (mongo) {
    await mongo.collection('users').deleteOne({ id })
  }
  const db = getDb()
  db.prepare('DELETE FROM users WHERE id = ?').run(id)
  res.json({ kicked: true, id })
})

export default router
