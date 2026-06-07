import type { Command } from '../types.js'
import { getCommandCount } from '../registry.js'
import { env } from '../../config/env.js'

const startTime = Date.now()

export const statusCommand: Command = {
  name: 'status',
  aliases: ['botstats'],
  category: 'core',
  description: 'Show bot status information',
  cooldown: 5000,
  async execute(ctx) {
    const uptime = Date.now() - startTime
    const hours = Math.floor(uptime / 3600000)
    const minutes = Math.floor((uptime % 3600000) / 60000)
    const seconds = Math.floor((uptime % 60000) / 1000)
    const mem = process.memoryUsage()

    const lines = [
      '*Bot Status*',
      '',
      `Name: ${env.BOT_NAME}`,
      `Prefix: ${env.BOT_PREFIX}`,
      `Commands: ${getCommandCount()}`,
      `Uptime: ${hours}h ${minutes}m ${seconds}s`,
      `Memory: ${(mem.heapUsed / 1024 / 1024).toFixed(1)} MB`,
      `Node: ${process.version}`,
      `Env: ${env.NODE_ENV}`,
    ]

    await ctx.reply(lines.join('\n'))
  },
}
