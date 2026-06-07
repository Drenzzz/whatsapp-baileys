export enum ErrorCode {
  TIMEOUT = 'TIMEOUT',
  NETWORK_ERROR = 'NETWORK_ERROR',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  RATE_LIMITED = 'RATE_LIMITED',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',
  INVALID_INPUT = 'INVALID_INPUT',
  COMMAND_NOT_FOUND = 'COMMAND_NOT_FOUND',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

export class BotError extends Error {
  readonly code: ErrorCode
  readonly isOperational: boolean

  constructor(code: ErrorCode, message: string, options?: { isOperational?: boolean; cause?: unknown }) {
    super(message, { cause: options?.cause })
    this.name = 'BotError'
    this.code = code
    this.isOperational = options?.isOperational ?? true
  }

  static from(err: unknown): BotError {
    if (err instanceof BotError) return err

    if (err instanceof Error) {
      const msg = err.message.toLowerCase()

      if (msg.includes('timeout')) {
        return new BotError(ErrorCode.TIMEOUT, err.message, { cause: err })
      }
      if (msg.includes('network') || msg.includes('econnreset') || msg.includes('fetch')) {
        return new BotError(ErrorCode.NETWORK_ERROR, err.message, { cause: err })
      }
      if (msg.includes('permission') || msg.includes('forbidden')) {
        return new BotError(ErrorCode.PERMISSION_DENIED, err.message, { cause: err })
      }
      if (msg.includes('rate limit') || msg.includes('429')) {
        return new BotError(ErrorCode.RATE_LIMITED, err.message, { cause: err })
      }
      if (msg.includes('quota') || msg.includes('limit exceeded')) {
        return new BotError(ErrorCode.QUOTA_EXCEEDED, err.message, { cause: err })
      }

      return new BotError(ErrorCode.INTERNAL_ERROR, err.message, { isOperational: false, cause: err })
    }

    return new BotError(ErrorCode.INTERNAL_ERROR, String(err), { isOperational: false })
  }
}

const SAFE_MESSAGES: Record<ErrorCode, string> = {
  [ErrorCode.TIMEOUT]: 'Request timeout, coba lagi nanti.',
  [ErrorCode.NETWORK_ERROR]: 'Koneksi bermasalah, coba lagi nanti.',
  [ErrorCode.PERMISSION_DENIED]: 'Tidak punya akses untuk menjalankan command ini.',
  [ErrorCode.RATE_LIMITED]: 'Terlalu banyak request, tunggu sebentar.',
  [ErrorCode.QUOTA_EXCEEDED]: 'Quota habis, coba lagi besok.',
  [ErrorCode.INVALID_INPUT]: 'Input tidak valid, cek format command.',
  [ErrorCode.COMMAND_NOT_FOUND]: 'Command tidak dikenali.',
  [ErrorCode.INTERNAL_ERROR]: 'Terjadi kesalahan saat menjalankan command.',
}

export function getSafeErrorMessage(code: ErrorCode): string {
  return SAFE_MESSAGES[code] ?? SAFE_MESSAGES[ErrorCode.INTERNAL_ERROR]
}
