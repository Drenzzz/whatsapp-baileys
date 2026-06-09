import { config as dotenvConfig } from 'dotenv'
import dns from 'node:dns'
import { z } from 'zod'

dns.setDefaultResultOrder('ipv4first')

dotenvConfig()

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  LOG_FILE: z.string().optional(),
  BOT_NAME: z.string().min(1, 'BOT_NAME is required'),
  BOT_PREFIX: z.string().min(1, 'BOT_PREFIX is required'),
  OWNER_NUMBER: z.string().min(1, 'OWNER_NUMBER is required'),
  OWNER_LID: z.string().optional(),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  HTTP_PORT: z.coerce.number().int().positive().default(3000),
  HTTP_HOST: z.string().default('127.0.0.1'),
  ADMIN_TOKEN: z.string().min(1, 'ADMIN_TOKEN is required'),
  BOT_TIMEZONE: z.string().default('Asia/Jakarta'),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().optional(),
  GEMINI_FALLBACK_MODEL: z.string().optional(),
  GROQ_API_KEY: z.string().optional(),
  GROQ_MODEL: z.string().optional(),
  GROQ_FALLBACK_MODEL: z.string().optional(),
  AI_PRIMARY_PROVIDER: z.enum(['gemini', 'groq']).default('gemini'),
  AI_TIMEOUT_MS: z.coerce.number().int().positive().default(30000),
  AI_MAX_PROMPT_CHARS: z.coerce.number().int().positive().default(4000),
  AI_DAILY_LIMIT_PER_USER: z.coerce.number().int().positive().default(50),
  AI_RATE_LIMIT_WINDOW_MINUTES: z.coerce.number().int().positive().default(10),
  AI_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
  WEATHER_CACHE_MINUTES: z.coerce.number().int().positive().default(20),
  MEDIA_TEMP_DIR: z.string().default('./tmp'),
  MEDIA_MAX_IMAGE_MB: z.coerce.number().int().positive().default(5),
  MEDIA_MAX_VIDEO_MB: z.coerce.number().int().positive().default(10),
  MEDIA_MAX_VIDEO_SECONDS: z.coerce.number().int().positive().default(8),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('Invalid environment variables:')
  for (const issue of parsed.error.issues) {
    console.error(`  ${issue.path.join('.')}: ${issue.message}`)
  }
  process.exit(1)
}

export const env = parsed.data
export type Env = z.infer<typeof envSchema>

const sensitiveKeys = [
  'ADMIN_TOKEN',
  'GEMINI_API_KEY',
  'GROQ_API_KEY',
  'DATABASE_URL',
  'OWNER_NUMBER',
  'OWNER_LID',
] as const

export function printEnvReport(): void {
  const entries = Object.entries(env) as [string, unknown][]
  const pad = Math.max(...entries.map(([k]) => k.length)) + 2

  console.log('\n=== Environment Report ===')
  for (const [key, value] of entries) {
    const isSensitive = sensitiveKeys.includes(key as (typeof sensitiveKeys)[number])
    const display = isSensitive ? (value ? '***set***' : '(empty)') : String(value)
    console.log(`  ${key.padEnd(pad)} ${display}`)
  }
  console.log('==========================\n')
}
