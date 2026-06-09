import { createMiddleware } from 'hono/factory'
import { env } from '../../config/env.js'

export const adminAuth = createMiddleware(async (c, next) => {
  const authHeader = c.req.header('Authorization')
  const token = authHeader?.split(' ')[1]

  if (token !== env.ADMIN_TOKEN) {
    return c.json({ error: 'Unauthorized' }, 401)
  }

  await next()
})
