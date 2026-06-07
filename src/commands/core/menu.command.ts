import type { Command } from '../types.js'
import { getAllCommands } from '../registry.js'
import type { CommandCategory } from '../types.js'

const CATEGORY_LABELS: Record<CommandCategory, string> = {
  core: 'Core',
  utility: 'Utility',
  fun: 'Fun',
  ai: 'AI',
  media: 'Media',
  admin: 'Admin',
  owner: 'Owner',
}

const CATEGORY_ORDER: CommandCategory[] = [
  'core',
  'utility',
  'fun',
  'ai',
  'media',
  'admin',
  'owner',
]

export const menuCommand: Command = {
  name: 'menu',
  aliases: ['help'],
  category: 'core',
  description: 'Show all available commands grouped by category',
  cooldown: 5000,
  async execute(ctx) {
    const commands = getAllCommands()
    const grouped = new Map<CommandCategory, typeof commands>()

    for (const cmd of commands) {
      const list = grouped.get(cmd.category) || []
      list.push(cmd)
      grouped.set(cmd.category, list)
    }

    const lines: string[] = ['*Bot Menu*\n']

    for (const category of CATEGORY_ORDER) {
      const cmds = grouped.get(category)
      if (!cmds || cmds.length === 0) continue

      lines.push(`*${CATEGORY_LABELS[category]}*`)
      for (const cmd of cmds) {
        const aliases = cmd.aliases ? ` (${cmd.aliases.join(', ')})` : ''
        const usage = cmd.usage ? ` ${cmd.usage}` : ''
        lines.push(`  .${cmd.name}${aliases}${usage} - ${cmd.description}`)
      }
      lines.push('')
    }

    await ctx.reply(lines.join('\n'))
  },
}
