import type { Command } from '../types.js'
import { geocode, getForecast, formatWeather } from '../../services/weather/weather.service.js'
import { getCachedWeather, setCachedWeather } from '../../services/weather/weather-cache.js'

export const weatherCommand: Command = {
  name: 'weather',
  aliases: ['cuaca'],
  category: 'utility',
  description: 'Cek cuaca saat ini di kota tertentu',
  usage: '.weather <kota>',
  cooldown: 10_000,
  async execute(ctx) {
    const city = ctx.args.join(' ').trim()
    if (!city) {
      await ctx.reply('Format: .weather <nama kota>\nContoh: .weather Jakarta')
      return
    }

    const cached = getCachedWeather(city)
    if (cached) {
      await ctx.reply(formatWeather({ name: cached.city, country: cached.country, lat: 0, lon: 0 }, cached.forecast))
      return
    }

    const geo = await geocode(city)
    if (!geo) {
      await ctx.reply(`Kota "${city}" tidak ditemukan. Coba nama kota lain.`)
      return
    }

    const forecast = await getForecast(geo.lat, geo.lon)
    if (!forecast) {
      await ctx.reply('Gagal mengambil data cuaca. Coba lagi nanti.')
      return
    }

    setCachedWeather(geo.name, { city: geo.name, country: geo.country, forecast })

    await ctx.reply(formatWeather(geo, forecast))
  },
}
