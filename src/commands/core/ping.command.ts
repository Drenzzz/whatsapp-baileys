import type { Command } from '../types.js'

const startTime = Date.now()

export const pingCommand: Command = {
  name: 'ping',
  category: 'core',
  description: 'Check bot responsiveness',
  cooldown: 3000,
  async execute(ctx) {
    const latency = Date.now() - ctx.message.timestamp * 1000
    await ctx.reply(`Pong! Latency: ${latency}ms`)
  },
}

export const runtimeCommand: Command = {
  name: 'runtime',
  category: 'core',
  description: 'Show bot uptime',
  cooldown: 3000,
  async execute(ctx) {
    const uptime = Date.now() - startTime
    const hours = Math.floor(uptime / 3600000)
    const minutes = Math.floor((uptime % 3600000) / 60000)
    const seconds = Math.floor((uptime % 60000) / 1000)
    await ctx.reply(`Uptime: ${hours}h ${minutes}m ${seconds}s`)
  },
}

export const helpCommand: Command = {
  name: 'help',
  aliases: ['h'],
  category: 'core',
  description: 'Show available commands',
  cooldown: 3000,
  async execute(ctx) {
    await ctx.reply('Gunakan .menu untuk melihat semua command yang tersedia.')
  },
}
