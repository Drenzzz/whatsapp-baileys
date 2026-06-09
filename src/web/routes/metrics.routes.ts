import { Hono } from 'hono'
import { db } from '../../db/client.js'
import { users, groups, commandLogs } from '../../db/schema.js'
import { getCommandCount } from '../../commands/registry.js'
import { env } from '../../config/env.js'
import { adminAuth } from '../middlewares/auth.middleware.js'

const startTime = Date.now()

const metricsRoutes = new Hono()

metricsRoutes.use('*', adminAuth)

metricsRoutes.get('/metrics', (c) => {
  const uptime = Date.now() - startTime
  const hours = Math.floor(uptime / 3600000)
  const minutes = Math.floor((uptime % 3600000) / 60000)
  const seconds = Math.floor((uptime % 60000) / 1000)

  const mem = process.memoryUsage()
  const cpu = process.cpuUsage()

  const userCount = db.select({ count: users.id }).from(users).all().length
  const groupCount = db.select({ count: groups.id }).from(groups).all().length
  const commandLogCount = db.select({ count: commandLogs.id }).from(commandLogs).all().length

  return c.json({
    uptime: `${hours}h ${minutes}m ${seconds}s`,
    memory: {
      heapUsedMB: +(mem.heapUsed / 1024 / 1024).toFixed(1),
      heapTotalMB: +(mem.heapTotal / 1024 / 1024).toFixed(1),
      rssMB: +(mem.rss / 1024 / 1024).toFixed(1),
      externalMB: +(mem.external / 1024 / 1024).toFixed(1),
    },
    cpu: {
      user: cpu.user,
      system: cpu.system,
    },
    bot: {
      name: env.BOT_NAME,
      prefix: env.BOT_PREFIX,
      commandCount: getCommandCount(),
    },
    database: {
      users: userCount,
      groups: groupCount,
      commandLogs: commandLogCount,
    },
    timestamp: new Date().toISOString(),
  })
})

export { metricsRoutes }
