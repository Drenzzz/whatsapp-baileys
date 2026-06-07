import { getGroupSettings } from '../db/repositories/group.repo.js'
import type { CommandContext } from '../commands/types.js'

export async function disabledCommandMiddleware(ctx: CommandContext): Promise<boolean> {
  if (!ctx.isGroup || !ctx.groupJid) return true

  const settings = await getGroupSettings(ctx.groupJid)
  if (!settings?.disabledCommandsJson) return true

  try {
    const disabledCommands = JSON.parse(settings.disabledCommandsJson) as string[]
    if (disabledCommands.includes(ctx.commandName)) {
      await ctx.reply(`Command \`.${ctx.commandName}\` dinonaktifkan di grup ini.`)
      return false
    }
  } catch {
    return true
  }

  return true
}
