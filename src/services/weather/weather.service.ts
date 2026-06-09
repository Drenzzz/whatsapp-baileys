import { CONSTANTS } from '../../config/constants.js'
import { env } from '../../config/env.js'

export interface GeocodingResult {
  name: string
  country: string
  admin1?: string
  lat: number
  lon: number
}

export interface ForecastResult {
  temperature: number
  humidity: number
  windSpeed: number
  weatherCode: number
  dailyMax: number
  dailyMin: number
  precipitationProbability: number
}

export async function geocode(city: string): Promise<GeocodingResult | null> {
  const url = `${CONSTANTS.WEATHER.GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1&language=en`
  const res = await fetch(url)
  if (!res.ok) return null

  const data = await res.json() as {
    results?: Array<{ name: string; country: string; admin1?: string; latitude: number; longitude: number }>
  }

  if (!data.results?.length) return null
  const r = data.results[0]
  return { name: r.name, country: r.country, admin1: r.admin1, lat: r.latitude, lon: r.longitude }
}

export async function getForecast(lat: number, lon: number): Promise<ForecastResult | null> {
  const params = [
    `latitude=${lat}`,
    `longitude=${lon}`,
    'current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
    'daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    `timezone=${env.BOT_TIMEZONE}`,
  ]
  const url = `${CONSTANTS.WEATHER.FORECAST_URL}?${params.join('&')}`

  const res = await fetch(url)
  if (!res.ok) return null

  const data = await res.json() as {
    current?: {
      temperature_2m?: number
      relative_humidity_2m?: number
      weather_code?: number
      wind_speed_10m?: number
    }
    daily?: {
      temperature_2m_max?: number[]
      temperature_2m_min?: number[]
      precipitation_probability_max?: number[]
    }
  }

  if (!data.current || !data.daily) return null

  return {
    temperature: data.current.temperature_2m ?? 0,
    humidity: data.current.relative_humidity_2m ?? 0,
    windSpeed: data.current.wind_speed_10m ?? 0,
    weatherCode: data.current.weather_code ?? 0,
    dailyMax: data.daily.temperature_2m_max?.[0] ?? 0,
    dailyMin: data.daily.temperature_2m_min?.[0] ?? 0,
    precipitationProbability: data.daily.precipitation_probability_max?.[0] ?? 0,
  }
}

const WMO_CODES: Record<number, string> = {
  0: 'Cerah',
  1: 'Sebagian Cerah',
  2: 'Berawan',
  3: 'Mendung',
  45: 'Berkabut',
  48: 'Kabut Beku',
  51: 'Gerimis Ringan',
  53: 'Gerimis',
  55: 'Gerimis Lebat',
  56: 'Gerimis Beku',
  57: 'Gerimis Lebat Beku',
  61: 'Hujan Ringan',
  63: 'Hujan',
  65: 'Hujan Lebat',
  66: 'Hujan Beku',
  67: 'Hujan Lebat Beku',
  71: 'Salju Ringan',
  73: 'Salju',
  75: 'Salju Lebat',
  77: 'Butiran Salju',
  80: 'Hujan Deras',
  81: 'Hujan Deras',
  82: 'Hujan Sangat Lebat',
  85: 'Hujan Salju',
  86: 'Hujan Salju Lebat',
  95: 'Badai Petir',
  96: 'Badai Petir Hujan Es',
  99: 'Badai Petir Hujan Es Lebat',
}

export function getWeatherEmoji(code: number): string {
  if (code === 0) return '☀️'
  if (code <= 2) return '⛅'
  if (code === 3) return '☁️'
  if (code >= 45 && code <= 48) return '🌫️'
  if (code >= 51 && code <= 67) return '🌧️'
  if (code >= 71 && code <= 77) return '❄️'
  if (code >= 80 && code <= 82) return '🌧️'
  if (code >= 85 && code <= 86) return '🌨️'
  if (code >= 95) return '⛈️'
  return '🌡️'
}

export function formatWeather(city: GeocodingResult, forecast: ForecastResult): string {
  const weather = WMO_CODES[forecast.weatherCode] ?? 'Unknown'
  const emoji = getWeatherEmoji(forecast.weatherCode)

  return [
    `*${emoji} Cuaca ${city.name}, ${city.country}*`,
    '',
    `*Suhu:* ${forecast.temperature}°C`,
    `*Kondisi:* ${weather}`,
    `*Kelembapan:* ${forecast.humidity}%`,
    `*Angin:* ${forecast.windSpeed} km/h`,
    '',
    `*Tinggi:* ${forecast.dailyMax}°C`,
    `*Rendah:* ${forecast.dailyMin}°C`,
    `*Hujan:* ${forecast.precipitationProbability}%`,
  ].join('\n')
}
