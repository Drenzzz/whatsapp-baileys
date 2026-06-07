import path from 'node:path'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import * as schema from './schema.js'

function resolveDbPath(databaseUrl: string): string {
  const filePath = databaseUrl.replace('file:', '')
  return path.resolve(filePath)
}

const dbPath = resolveDbPath(process.env.DATABASE_URL ?? 'file:./database.sqlite')
const sqlite = new Database(dbPath)

sqlite.pragma('journal_mode = WAL')
sqlite.pragma('foreign_keys = ON')

export const db = drizzle(sqlite, { schema })

export function runMigrate(): void {
  migrate(db, { migrationsFolder: path.resolve('src/db/migrations') })
}
