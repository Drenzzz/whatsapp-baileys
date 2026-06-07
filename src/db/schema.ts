import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  jid: text('jid').notNull().unique(),
  displayName: text('display_name'),
  xp: integer('xp').notNull().default(0),
  coin: integer('coin').notNull().default(0),
  isBanned: integer('is_banned', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
})

export const groups = sqliteTable('groups', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  jid: text('jid').notNull().unique(),
  name: text('name'),
  isBanned: integer('is_banned', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
})

export const groupSettings = sqliteTable('group_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  groupId: text('group_id').notNull().unique(),
  prefix: text('prefix').notNull().default('.'),
  welcomeEnabled: integer('welcome_enabled', { mode: 'boolean' }).notNull().default(false),
  welcomeTemplate: text('welcome_template'),
  goodbyeEnabled: integer('goodbye_enabled', { mode: 'boolean' }).notNull().default(false),
  goodbyeTemplate: text('goodbye_template'),
  rulesText: text('rules_text'),
  antilinkEnabled: integer('antilink_enabled', { mode: 'boolean' }).notNull().default(false),
  disabledCommandsJson: text('disabled_commands_json'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
})

export const commandLogs = sqliteTable('command_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  commandName: text('command_name').notNull(),
  userJid: text('user_jid'),
  groupJid: text('group_jid'),
  success: integer('success', { mode: 'boolean' }).notNull(),
  durationMs: integer('duration_ms'),
  errorCode: text('error_code'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
})
