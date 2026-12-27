import { MongoClient, type Db } from 'mongodb'

let client: MongoClient | null = null
let mongoDb: Db | null = null

export async function connectMongo(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI?.trim()
  if (!uri) return null
  if (mongoDb) return mongoDb

  try {
    client = new MongoClient(uri)
    await client.connect()
    mongoDb = client.db(process.env.MONGODB_DB || 'aiorb')
    console.log('[MongoDB] Connected successfully to', mongoDb.databaseName)
    await syncUsersFromMongo(mongoDb)
    await syncKeysFromMongo(mongoDb)
    await seedDefaultNvidiaKey()
    return mongoDb
  } catch (err) {
    console.error('[MongoDB] Connection failed:', (err as Error).message)
    return null
  }
}

async function syncUsersFromMongo(db: Db) {
  try {
    const { getDb } = await import('./index.js')
    const sqlite = getDb()
    const users = await db.collection('users').find({}).toArray()
    for (const u of users) {
      if (!u.id || !u.email || !u.password_hash) continue
      sqlite
        .prepare(
          'INSERT OR IGNORE INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)'
        )
        .run(u.id, u.email, u.password_hash, u.created_at ?? Date.now())
    }
    if (users.length > 0) {
      console.log(`[MongoDB] Restored ${users.length} user(s) into SQLite`)
    }
  } catch (err) {
    console.warn('[MongoDB] User sync skipped:', (err as Error).message)
  }
}

export async function saveUserToMongo(email: string) {
  if (!mongoDb) return
  try {
    const { getDb } = await import('./index.js')
    const sqlite = getDb()
    const row = sqlite
      .prepare('SELECT id, email, password_hash, created_at FROM users WHERE email = ?')
      .get(email.trim().toLowerCase()) as
      | { id: string; email: string; password_hash: string; created_at: number }
      | undefined
    if (!row) return
    await mongoDb.collection('users').updateOne(
      { email: row.email },
      { $set: row },
      { upsert: true }
    )
  } catch {
    // ignore
  }
}

async function syncKeysFromMongo(db: Db) {
  try {
    const { getDb } = await import('./index.js')
    const sqlite = getDb()
    const keys = await db.collection('api_keys').find({}).toArray()
    for (const k of keys) {
      if (!k.id || !k.platform || !k.encrypted_key) continue
      sqlite
        .prepare(
          'INSERT OR IGNORE INTO api_keys (id, platform, label, encrypted_key, key_hint, enabled, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )
        .run(
          k.id,
          k.platform,
          k.label ?? '',
          k.encrypted_key,
          k.key_hint ?? '',
          k.enabled ?? 1,
          k.status ?? 'healthy',
          k.created_at ?? Date.now(),
          k.updated_at ?? Date.now()
        )
    }
    if (keys.length > 0) {
      console.log(`[MongoDB] Restored ${keys.length} API key(s) into SQLite`)
    }
  } catch (err) {
    console.warn('[MongoDB] Key sync skipped:', (err as Error).message)
  }
}

export async function seedDefaultNvidiaKey() {
  const apiKey = process.env.NVIDIA_API_KEY?.trim()
  if (!apiKey) return
  try {
    const { getDb } = await import('./index.js')
    const { encrypt } = await import('../lib/crypto.js')
    const sqlite = getDb()
    const existing = sqlite
      .prepare("SELECT id FROM api_keys WHERE platform = 'nvidia' LIMIT 1")
      .get()
    if (existing) return
    const now = Date.now()
    sqlite
      .prepare(
        'INSERT INTO api_keys (id, platform, label, encrypted_key, key_hint, enabled, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)'
      )
      .run(
        `nvidia-default-${now}`,
        'nvidia',
        'Default NVIDIA Key',
        encrypt(apiKey),
        `...${apiKey.slice(-4)}`,
        'healthy',
        now,
        now
      )
    console.log('[Seed] Default NVIDIA API key configured')
  } catch (err) {
    console.warn('[Seed] NVIDIA key seed skipped:', (err as Error).message)
  }
}

export async function syncAllKeysToMongo() {
  if (!mongoDb) return
  try {
    const { getDb } = await import('./index.js')
    const sqlite = getDb()
    const rows = sqlite
      .prepare(
        'SELECT id, platform, label, encrypted_key, key_hint, enabled, status, created_at, updated_at FROM api_keys'
      )
      .all() as Array<{ id: string }>
    await mongoDb.collection('api_keys').deleteMany({})
    if (rows.length > 0) {
      await mongoDb.collection('api_keys').insertMany(rows)
    }
  } catch {
    // ignore
  }
}

export function getMongoDb(): Db | null {
  return mongoDb
}
