export const CONSTANTS = {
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
  WEATHER: {
    GEOCODING_URL: 'https://geocoding-api.open-meteo.com/v1/search',
    FORECAST_URL: 'https://api.open-meteo.com/v1/forecast',
  },
} as const
