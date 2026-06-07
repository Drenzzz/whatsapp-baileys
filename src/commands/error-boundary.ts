import type { CommandContext } from './types.js'
import { createChildLogger } from '../utils/logger.js'

const logger = createChildLogger('cmd:error')

export async function commandErrorBoundary(
  ctx: CommandContext,
  handler: () => Promise<void>,
): Promise<{ success: boolean; durationMs: number; errorCode?: string }> {
  const start = Date.now()

  try {
    await handler()
    return { success: true, durationMs: Date.now() - start }
  } catch (err) {
    const durationMs = Date.now() - start
    const errorCode = classifyError(err)

    logger.error(
      {
        command: ctx.commandName,
        user: ctx.userJid,
        group: ctx.groupJid,
        durationMs,
        errorCode,
        err,
      },
      'Command execution failed',
    )

    const safeMessage = getSafeErrorMessage(errorCode)
    await ctx.reply(safeMessage).catch(() => {})

    return { success: false, durationMs, errorCode }
  }
}

function classifyError(err: unknown): string {
  if (err instanceof Error) {
    const msg = err.message.toLowerCase()
    if (msg.includes('timeout')) return 'TIMEOUT'
    if (msg.includes('network') || msg.includes('econnreset')) return 'NETWORK_ERROR'
    if (msg.includes('permission') || msg.includes('forbidden')) return 'PERMISSION_DENIED'
    if (msg.includes('rate limit') || msg.includes('429')) return 'RATE_LIMITED'
    if (msg.includes('quota') || msg.includes('limit exceeded')) return 'QUOTA_EXCEEDED'
  }
  return 'INTERNAL_ERROR'
}

function getSafeErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'TIMEOUT':
      return 'Request timeout, coba lagi nanti.'
    case 'NETWORK_ERROR':
      return 'Koneksi bermasalah, coba lagi nanti.'
    case 'PERMISSION_DENIED':
      return 'Tidak punya akses untuk menjalankan command ini.'
    case 'RATE_LIMITED':
      return 'Terlalu banyak request, tunggu sebentar.'
    case 'QUOTA_EXCEEDED':
      return 'Quota habis, coba lagi besok.'
    default:
      return 'Terjadi kesalahan saat menjalankan command.'
  }
}
