import { Hono } from 'hono'
import { env } from '../../config/env.js'
import { getCommandCount } from '../../commands/registry.js'

const startTime = Date.now()

const healthRoutes = new Hono()

healthRoutes.get('/health', (c) => {
  return c.json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  })
})

healthRoutes.get('/status', (c) => {
  const uptime = Date.now() - startTime
  const hours = Math.floor(uptime / 3600000)
  const minutes = Math.floor((uptime % 3600000) / 60000)
  const seconds = Math.floor((uptime % 60000) / 1000)
  const mem = process.memoryUsage()

  return c.json({
    botName: env.BOT_NAME,
    uptime: `${hours}h ${minutes}m ${seconds}s`,
    memoryMB: +(mem.heapUsed / 1024 / 1024).toFixed(1),
    nodeVersion: process.version,
    commandCount: getCommandCount(),
    env: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  })
})

export { healthRoutes }
