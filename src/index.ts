import { env, printEnvReport } from './config/env.js'
import { createChildLogger } from './utils/logger.js'

const logger = createChildLogger('app:main')
import { createSocket, registerMessageEvents } from './wa/index.js'
import { registerAllCommands } from './commands/index.js'

async function main() {
  printEnvReport()
  logger.info({ nodeEnv: env.NODE_ENV, botName: env.BOT_NAME }, 'Bot starting')

  registerAllCommands()
  logger.info('Commands registered')

  const { start, stop } = await createSocket({
    onSocket: (sock) => registerMessageEvents(sock),
  })

  await start()

  logger.info('Bot initialized, waiting for WhatsApp connection')

  const shutdown = async () => {
    logger.info('Shutdown signal received, cleaning up')
    stop()
    logger.info('Bot stopped')
    process.exit(0)
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

main().catch((err) => {
  logger.fatal({ err }, 'Fatal error during startup')
  process.exit(1)
})
