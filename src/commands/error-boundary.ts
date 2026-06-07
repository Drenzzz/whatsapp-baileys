import type { CommandContext } from './types.js'
import { createChildLogger } from '../utils/logger.js'
import { BotError, type ErrorCode, getSafeErrorMessage } from '../utils/errors.js'

const logger = createChildLogger('cmd:error')

export async function commandErrorBoundary(
  ctx: CommandContext,
  handler: () => Promise<void>,
): Promise<{ success: boolean; durationMs: number; errorCode?: ErrorCode }> {
  const start = Date.now()

  try {
    await handler()
    return { success: true, durationMs: Date.now() - start }
  } catch (err) {
    const durationMs = Date.now() - start
    const botError = BotError.from(err)

    logger.error(
      {
        command: ctx.commandName,
        user: ctx.userJid,
        group: ctx.groupJid,
        durationMs,
        errorCode: botError.code,
        err: botError.cause ?? botError,
      },
      'Command execution failed',
    )

    await ctx.reply(getSafeErrorMessage(botError.code)).catch(() => {})

    return { success: false, durationMs, errorCode: botError.code }
  }
}
