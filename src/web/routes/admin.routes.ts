import { Hono } from 'hono'
import { registerAllCommands } from '../../commands/index.js'
import { adminAuth } from '../middlewares/auth.middleware.js'

const adminRoutes = new Hono()

adminRoutes.use('*', adminAuth)

adminRoutes.post('/admin/reload', (c) => {
  registerAllCommands()

  return c.json({
    success: true,
    message: 'Commands reloaded',
    timestamp: new Date().toISOString(),
  })
})

export { adminRoutes }
