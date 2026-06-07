export const CONSTANTS = {
  BOT: {
    DEFAULT_PREFIX: '.',
    DEFAULT_NAME: 'MyWA Bot',
    DEFAULT_TIMEZONE: 'Asia/Jakarta',
  },
  AI: {
    RATE_LIMIT_WINDOW_MS: 10 * 60 * 1000,
    MAX_PROMPT_CHARS: 4000,
    TIMEOUT_MS: 30000,
  },
  WEATHER: {
    CACHE_TTL_MS: 20 * 60 * 1000,
    GEOCODING_URL: 'https://geocoding-api.open-meteo.com/v1/search',
    FORECAST_URL: 'https://api.open-meteo.com/v1/forecast',
  },
  MEDIA: {
    MAX_IMAGE_MB: 5,
    MAX_VIDEO_MB: 10,
    MAX_VIDEO_SECONDS: 8,
  },
  RATE_LIMITS: {
    AI_PER_USER: { max: 5, windowMs: 10 * 60 * 1000 },
    STICKER_PER_USER: { max: 15, windowMs: 10 * 60 * 1000 },
    MEDIA_PER_GROUP: { max: 40, windowMs: 10 * 60 * 1000 },
  },
  COOLDOWNS: {
    PING: 3_000,
    WEATHER: 10_000,
    COUPLE: 30_000,
    WAIFU: 15_000,
    AI: 30_000,
    STICKER: 10_000,
    TAGALL: 5 * 60_000,
  },
  WAIFU_RARITY: {
    common: 1,
    rare: 3,
    epic: 7,
    legendary: 15,
    mythic: 30,
  } as const,
  GAME_TTL: {
    MATH: 2 * 60_000,
    SUIT: 3 * 60_000,
    TTT: 10 * 60_000,
    TYPING: 2 * 60_000,
  },
} as const
