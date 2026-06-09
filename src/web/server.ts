import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serve } from '@hono/node-server'
import { env } from '../config/env.js'
import { createChildLogger } from '../utils/logger.js'

const logger = createChildLogger('web:server')

const app = new Hono().basePath('/api')

app.use('*', cors())

app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  })
})

export async function createWebServer(): Promise<{ stop: () => void }> {
  const port = env.HTTP_PORT
  const host = env.HTTP_HOST

  const server = serve(
    { fetch: app.fetch, port, hostname: host },
    (info) => {
      logger.info({ port: info.port, host }, 'HTTP server started')
    },
  )

  return {
    stop: () => {
      server.close()
      logger.info('HTTP server stopped')
    },
  }
}

export { app }
