import type { WASocket } from 'baileys'
import type { NormalizedMessage } from '../wa/types.js'

export type CommandCategory = 'core' | 'utility' | 'fun' | 'ai' | 'media' | 'admin' | 'owner'

export interface CommandRateLimit {
  max: number
  windowMs: number
}

export interface Command {
  name: string
  aliases?: string[]
  category: CommandCategory
  description: string
  usage?: string
  cooldown?: number
  groupOnly?: boolean
  privateOnly?: boolean
  adminOnly?: boolean
  botAdminOnly?: boolean
  ownerOnly?: boolean
  enabledByDefault?: boolean
  rateLimit?: CommandRateLimit
  execute: (ctx: CommandContext) => Promise<void>
}

export interface CommandContext {
  sock: WASocket
  message: NormalizedMessage
  args: string[]
  text: string
  commandName: string
  userJid: string
  groupJid?: string
  isGroup: boolean
  isAdmin: boolean
  isBotAdmin: boolean
  isOwner: boolean
  reply: (text: string) => Promise<void>
}
