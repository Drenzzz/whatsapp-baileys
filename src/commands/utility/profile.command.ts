import type { Command } from '../types.js'
import { upsertUser } from '../../db/repositories/user.repo.js'

function getLevel(xp: number): { level: number; progress: number } {
  const level = Math.floor(Math.sqrt(xp / 50))
  const nextLevelXp = ((level + 1) ** 2) * 50
  const prevLevelXp = (level ** 2) * 50
  const progress = Math.floor(((xp - prevLevelXp) / (nextLevelXp - prevLevelXp)) * 100)
  return { level, progress }
}

export const profileCommand: Command = {
  name: 'profile',
  aliases: ['me', 'profil'],
  category: 'utility',
  description: 'Lihat profil dan statistik kamu',
  usage: '.profile',
  cooldown: 5_000,
  async execute(ctx) {
    const user = upsertUser(ctx.userJid, { displayName: ctx.message.senderName || undefined })
    const { level, progress } = getLevel(user.xp)

    const lines = [
      `*👤 Profil ${user.displayName ?? 'Unknown'}*`,
      '',
      `*Level:* ${level} (${progress}%)`,
      `*XP:* ${user.xp}`,
      `*Coin:* ${user.coin}`,
      '',
      `*Bergabung:* ${new Date(user.createdAt).toLocaleDateString('id-ID')}`,
    ]

    await ctx.reply(lines.join('\n'))
  },
}
