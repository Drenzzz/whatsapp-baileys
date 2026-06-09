import fs from 'node:fs'
import path from 'node:path'
import { env, printEnvReport } from './config/env.js'
import { createChildLogger } from './utils/logger.js'
import { createSocket, registerMessageEvents } from './wa/index.js'
import { registerAllCommands } from './commands/index.js'
import { runMigrate } from './db/client.js'
import { createWebServer } from './web/server.js'

const logger = createChildLogger('app:main')

function cleanupTempDir(): void {
  const tempDir = path.resolve(env.MEDIA_TEMP_DIR)
  if (!fs.existsSync(tempDir)) return

  const now = Date.now()
  const ONE_HOUR_MS = 60 * 60 * 1000
  let removed = 0

  for (const file of fs.readdirSync(tempDir)) {
    const filePath = path.join(tempDir, file)
    const stat = fs.statSync(filePath)
    if (now - stat.mtimeMs > ONE_HOUR_MS) {
      fs.unlinkSync(filePath)
      removed++
    }
  }

  if (removed > 0) {
    logger.info({ removed }, 'Cleaned up stale temp files')
  }
}

async function main() {
  printEnvReport()
  logger.info({ nodeEnv: env.NODE_ENV, botName: env.BOT_NAME }, 'Bot starting')

  logger.info('Running database migrations...')
  runMigrate()
  logger.info('Database migrations complete')

  registerAllCommands()
  logger.info('Commands registered')

  cleanupTempDir()

  const { start, stop } = await createSocket({
    onSocket: (sock) => registerMessageEvents(sock),
  })

  await start()
  logger.info('Bot initialized, waiting for WhatsApp connection')

  const webServer = await createWebServer()

  let shutdownInProgress = false

  const shutdown = async (signal: string) => {
    if (shutdownInProgress) return
    shutdownInProgress = true

    logger.info({ signal }, 'Shutdown signal received')

    logger.info('Stopping HTTP server...')
    webServer.stop()

    logger.info('Stopping Baileys socket...')
    stop()

    logger.info('Flush logs...')
    logger.info('Shutdown complete')
    process.exit(0)
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))

  process.on('unhandledRejection', (reason) => {
    logger.error({ reason }, 'Unhandled promise rejection')
  })

  process.on('uncaughtException', (err) => {
    logger.fatal({ err }, 'Uncaught exception, shutting down')
    process.exit(1)
  })
}

main().catch((err) => {
  logger.fatal({ err }, 'Fatal error during startup')
  process.exit(1)
})
