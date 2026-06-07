import { eq } from 'drizzle-orm'
import { db } from '../client.js'
import { groups, groupSettings } from '../schema.js'

export function upsertGroup(jid: string, data?: { name?: string }) {
  const existing = db.select().from(groups).where(eq(groups.jid, jid)).get()

  if (existing) {
    if (data?.name) {
      db.update(groups)
        .set({ name: data.name, updatedAt: new Date() })
        .where(eq(groups.jid, jid))
        .run()
    }
    return db.select().from(groups).where(eq(groups.jid, jid)).get()!
  }

  db.insert(groups)
    .values({
      jid,
      name: data?.name ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .run()

  return db.select().from(groups).where(eq(groups.jid, jid)).get()!
}

export function findGroupByJid(jid: string) {
  return db.select().from(groups).where(eq(groups.jid, jid)).get()
}

export function banGroup(jid: string) {
  db.update(groups).set({ isBanned: true, updatedAt: new Date() }).where(eq(groups.jid, jid)).run()
}

export function unbanGroup(jid: string) {
  db.update(groups).set({ isBanned: false, updatedAt: new Date() }).where(eq(groups.jid, jid)).run()
}

export function isGroupBanned(jid: string): boolean {
  const group = findGroupByJid(jid)
  return group?.isBanned ?? false
}

export function getGroupSettings(groupId: string) {
  return db.select().from(groupSettings).where(eq(groupSettings.groupId, groupId)).get()
}

export function upsertGroupSettings(groupId: string, data: Partial<typeof groupSettings.$inferInsert>) {
  const existing = getGroupSettings(groupId)

  if (existing) {
    db.update(groupSettings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(groupSettings.groupId, groupId))
      .run()
  } else {
    db.insert(groupSettings)
      .values({ groupId, ...data, createdAt: new Date(), updatedAt: new Date() })
      .run()
  }

  return getGroupSettings(groupId)!
}
