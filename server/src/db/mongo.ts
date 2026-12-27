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

export function getMongoDb(): Db | null {
  return mongoDb
}
