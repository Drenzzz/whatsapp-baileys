import { makeWASocket, fetchLatestBaileysVersion, DisconnectReason } from 'baileys'
import type { WASocket } from 'baileys'
import qrcode from 'qrcode-terminal'
import { loadAuthState } from './auth.js'
import { logger } from '../utils/logger.js'

const MAX_RECONNECT_ATTEMPTS = 5
const RECONNECT_DELAYS_MS = [5000, 10000, 20000, 40000, 80000]

export interface SocketResult {
  sock: WASocket
  saveCreds: () => Promise<void>
  start: () => Promise<void>
  stop: () => void
}

export async function createSocket(): Promise<SocketResult> {
  const { state, saveCreds } = await loadAuthState()
  const { version } = await fetchLatestBaileysVersion()

  logger.info({ version }, 'Baileys version loaded')

  const sock = makeWASocket({
    version,
    auth: state,
    generateHighQualityLinkPreview: false,
    syncFullHistory: false,
    markOnlineOnConnect: false,
  })

  let reconnectAttempts = 0
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null

  function scheduleReconnect() {
    if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      logger.fatal('Max reconnect attempts reached, giving up')
      process.exit(1)
    }
    const delay = RECONNECT_DELAYS_MS[reconnectAttempts] ?? 80000
    reconnectAttempts++
    logger.info({ attempt: reconnectAttempts, delay }, 'Scheduling reconnect')
    reconnectTimer = setTimeout(() => {
      start()
    }, delay)
  }

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update

    if (qr) {
      logger.info('QR code generated, scan with WhatsApp')
      qrcode.generate(qr, { small: true })
      reconnectAttempts = 0
    }

    if (connection === 'close') {
      const statusCode = (lastDisconnect?.error as { output?: { statusCode?: number } })?.output
        ?.statusCode
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut

      logger.warn({ statusCode, shouldReconnect }, 'Connection closed')

      if (shouldReconnect) {
        scheduleReconnect()
      } else {
        logger.fatal('Logged out permanently, auth session invalidated')
        process.exit(1)
      }
    }

    if (connection === 'open') {
      logger.info('WhatsApp connection opened')
      reconnectAttempts = 0
    }
  })

  sock.ev.on('creds.update', saveCreds)

  async function start() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
    logger.info('Starting Baileys socket connection')
  }

  function stop() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
    sock.end(undefined)
    logger.info('Baileys socket stopped')
  }

  return { sock, saveCreds, start, stop }
}
