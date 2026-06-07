import { isUserBanned } from '../db/repositories/user.repo.js'
import { isGroupBanned } from '../db/repositories/group.repo.js'
import type { CommandContext } from '../commands/types.js'

export async function banCheckMiddleware(ctx: CommandContext): Promise<boolean> {
  if (await isUserBanned(ctx.userJid)) {
    await ctx.reply('Kamu dibanned dari menggunakan bot ini.')
    return false
  }

  if (ctx.isGroup && ctx.groupJid && await isGroupBanned(ctx.groupJid)) {
    await ctx.reply('Grup ini dibanned dari menggunakan bot ini.')
    return false
  }

  return true
}
