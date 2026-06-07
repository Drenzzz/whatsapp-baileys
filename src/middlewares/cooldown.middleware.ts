import type { Middleware } from './index.js'
import type { Command } from '../commands/types.js'
import { MemoryCache } from '../cache/memory-cache.js'

const cooldownCache = new MemoryCache<boolean>(60_000)

export function cooldownMiddleware(cmd: Command): Middleware {
  return async (ctx) => {
    if (!cmd.cooldown) return true

    const key = `${ctx.userJid}:${cmd.name}`
    if (cooldownCache.has(key)) {
      await ctx.reply(`Cooldown aktif, tunggu ${cmd.cooldown / 1000} detik.`)
      return false
    }

    cooldownCache.set(key, true, cmd.cooldown)
    return true
  }
}
