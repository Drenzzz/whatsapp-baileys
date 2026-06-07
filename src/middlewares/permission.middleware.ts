import type { Middleware } from './index.js'
import type { Command } from '../commands/types.js'
import { getGroupMetadata } from '../wa/helpers.js'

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
      const isBotAdmin = await getGroupMetadata(ctx.sock, ctx.groupJid!)
        .then((m) => m?.participants?.some((p) => p.admin === 'admin' || p.admin === 'superadmin'))
        .catch(() => false)
      if (!isBotAdmin) {
        await ctx.reply('Bot harus menjadi admin grup untuk menjalankan command ini.')
        return false
      }
    }

    return true
  }
}
