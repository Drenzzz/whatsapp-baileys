import type { Middleware } from './index.js'
import type { Command } from '../commands/types.js'

interface RateLimitEntry {
  count: number
  resetAt: number
}

const rateLimitStore = new Map<string, RateLimitEntry>()

export function rateLimitMiddleware(cmd: Command): Middleware {
  return async (ctx) => {
    if (!cmd.rateLimit) return true

    const key = `${ctx.userJid}:${cmd.name}`
    const now = Date.now()
    const entry = rateLimitStore.get(key)

    if (entry && now < entry.resetAt) {
      if (entry.count >= cmd.rateLimit.max) {
        const waitSec = Math.ceil((entry.resetAt - now) / 1000)
        await ctx.reply(`Rate limit aktif, tunggu ${waitSec} detik.`)
        return false
      }
      entry.count++
    } else {
      rateLimitStore.set(key, {
        count: 1,
        resetAt: now + cmd.rateLimit.windowMs,
      })
    }

    return true
  }
}
