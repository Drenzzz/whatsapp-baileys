import { MemoryCache } from '../../cache/memory-cache.js'
import { env } from '../../config/env.js'
import type { ForecastResult } from './weather.service.js'

interface CachedWeather {
  city: string
  country: string
  forecast: ForecastResult
}

const ttlMs = env.WEATHER_CACHE_MINUTES * 60 * 1000
const weatherCache = new MemoryCache<CachedWeather>(ttlMs)

export function getCachedWeather(city: string): CachedWeather | undefined {
  return weatherCache.get(city.toLowerCase())
}

export function setCachedWeather(city: string, data: CachedWeather): void {
  weatherCache.set(city.toLowerCase(), data)
}
