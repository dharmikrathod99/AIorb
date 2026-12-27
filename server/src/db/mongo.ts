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
    return mongoDb
  } catch (err) {
    console.error('[MongoDB] Connection failed:', (err as Error).message)
    return null
  }
}

export function getMongoDb(): Db | null {
  return mongoDb
}
