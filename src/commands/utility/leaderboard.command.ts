import type { Command } from '../types.js'
import { getTopUsers } from '../../db/repositories/user.repo.js'

const MEDALS = ['🥇', '🥈', '🥉']

export const leaderboardCommand: Command = {
  name: 'leaderboard',
  aliases: ['lb', 'top', 'ranking'],
  category: 'utility',
  description: 'Lihat peringkat pengguna teratas berdasarkan XP',
  usage: '.leaderboard',
  cooldown: 10_000,
  async execute(ctx) {
    const topUsers = getTopUsers(10)

    if (!topUsers.length) {
      await ctx.reply('Belum ada data pengguna.')
      return
    }

    const lines = ['*🏆 Leaderboard*', '']

    topUsers.forEach((user, i) => {
      const medal = MEDALS[i] ?? `${i + 1}.`
      const name = user.displayName ?? user.jid.split('@')[0]
      lines.push(`${medal} *${name}* — XP ${user.xp}`)
    })

    await ctx.reply(lines.join('\n'))
  },
}
