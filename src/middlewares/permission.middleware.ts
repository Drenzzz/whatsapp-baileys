import type { Middleware } from './index.js'
import type { Command } from '../commands/types.js'
import { getCachedGroupMetadata, isBotAdmin } from '../cache/group-metadata-cache.js'

export function permissionMiddleware(cmd: Command): Middleware {
  return async (ctx) => {
    if (cmd.groupOnly && !ctx.isGroup) {
      await ctx.reply('Command ini hanya bisa digunakan di grup.')
      return false
    }

    if (cmd.privateOnly && ctx.isGroup) {
      await ctx.reply('Command ini hanya bisa digunakan di private chat.')
      return false
    }

    if (cmd.ownerOnly && !ctx.isOwner) {
      await ctx.reply('Command ini hanya untuk owner bot.')
      return false
    }

    if (cmd.adminOnly && !ctx.isAdmin) {
      await ctx.reply('Command ini hanya untuk admin grup.')
      return false
    }

    if (cmd.botAdminOnly && ctx.isGroup) {
      const metadata = await getCachedGroupMetadata(ctx.sock, ctx.groupJid!)
      const botJid = ctx.sock.user?.id ?? ''
      if (!isBotAdmin(metadata, botJid)) {
        await ctx.reply('Bot harus menjadi admin grup untuk menjalankan command ini.')
        return false
      }
    }

    return true
  }
}
