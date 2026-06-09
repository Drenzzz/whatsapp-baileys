import { eq } from 'drizzle-orm'
import { db } from '../client.js'
import { users } from '../schema.js'

export function upsertUser(jid: string, data?: { displayName?: string }) {
  const existing = db.select().from(users).where(eq(users.jid, jid)).get()

  if (existing) {
    if (data?.displayName) {
      db.update(users)
        .set({ displayName: data.displayName, updatedAt: new Date() })
        .where(eq(users.jid, jid))
        .run()
    }
    return db.select().from(users).where(eq(users.jid, jid)).get()!
  }

  db.insert(users)
    .values({
      jid,
      displayName: data?.displayName ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .run()

  return db.select().from(users).where(eq(users.jid, jid)).get()!
}

export function findUserByJid(jid: string) {
  return db.select().from(users).where(eq(users.jid, jid)).get()
}

export function updateXp(jid: string, xpToAdd: number) {
  const user = findUserByJid(jid)
  if (!user) return null

  db.update(users)
    .set({ xp: user.xp + xpToAdd, updatedAt: new Date() })
    .where(eq(users.jid, jid))
    .run()

  return findUserByJid(jid)!
}

export function addCoin(jid: string, coinToAdd: number) {
  const user = findUserByJid(jid)
  if (!user) return null

  db.update(users)
    .set({ coin: user.coin + coinToAdd, updatedAt: new Date() })
    .where(eq(users.jid, jid))
    .run()

  return findUserByJid(jid)!
}

export function banUser(jid: string) {
  db.update(users).set({ isBanned: true, updatedAt: new Date() }).where(eq(users.jid, jid)).run()
}

export function unbanUser(jid: string) {
  db.update(users).set({ isBanned: false, updatedAt: new Date() }).where(eq(users.jid, jid)).run()
}

export function isUserBanned(jid: string): boolean {
  const user = findUserByJid(jid)
  return user?.isBanned ?? false
}

export function getTopUsers(limit: number = 10) {
  return db.select().from(users).orderBy(users.xp).all().slice(-limit).reverse()
}
