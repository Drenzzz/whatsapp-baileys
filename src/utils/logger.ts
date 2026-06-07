import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import pino from 'pino'
import { env } from '../config/env.js'

const redactionPaths = ['GEMINI_API_KEY', 'GROQ_API_KEY', 'ADMIN_TOKEN', 'DATABASE_URL']

function createTransport() {
  const targets: pino.TransportTargetOptions[] = [
    {
      target: 'pino-pretty',
      level: env.LOG_LEVEL,
      options: { colorize: env.NODE_ENV !== 'production' },
    },
  ]

  if (env.LOG_FILE) {
    const logDir = path.dirname(env.LOG_FILE)
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true })
    }
    targets.push({
      target: 'pino/file',
      level: env.LOG_LEVEL,
      options: { destination: env.LOG_FILE, mkdir: true },
    })
  }

  return targets.length === 1 ? targets[0] : { targets }
}

export const logger = pino({
  level: env.LOG_LEVEL,
  transport: createTransport(),
  redact: {
    paths: redactionPaths,
    censor: '[REDACTED]',
  },
  base: { pid: false },
  timestamp: pino.stdTimeFunctions.isoTime,
})

export function createChildLogger(name: string) {
  return logger.child({ module: name })
}

export function generateRunId(): string {
  return crypto.randomBytes(4).toString('hex')
}

export type Logger = typeof logger
