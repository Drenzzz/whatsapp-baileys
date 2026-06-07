import pino from 'pino'
import { env } from '../config/env.js'

const redactionPaths = [
  'GEMINI_API_KEY',
  'GROQ_API_KEY',
  'ADMIN_TOKEN',
]

export const logger = pino({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  transport:
    env.NODE_ENV !== 'production'
      ? { target: 'pino-pretty', options: { colorize: true } }
      : undefined,
  redact: {
    paths: redactionPaths,
    censor: '[REDACTED]',
  },
  base: { pid: false },
  timestamp: pino.stdTimeFunctions.isoTime,
})

export type Logger = typeof logger
