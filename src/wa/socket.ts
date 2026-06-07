import { makeWASocket, fetchLatestBaileysVersion, DisconnectReason } from 'baileys'
import type { WASocket } from 'baileys'
import type { ConnectionState } from 'baileys/lib/Types/State.js'
import fs from 'node:fs'
import path from 'node:path'
import qrcode from 'qrcode-terminal'
import { loadAuthState } from './auth.js'
import { createChildLogger } from '../utils/logger.js'

const logger = createChildLogger('wa:socket')

const MAX_RECONNECT_ATTEMPTS = 5
const RECONNECT_DELAYS_MS = [5000, 10000, 20000, 40000, 80000]

export interface SocketResult {
  getSocket: () => WASocket | null
  start: () => Promise<void>
  stop: () => void
}

interface SocketOptions {
  onSocket?: (sock: WASocket) => void
}

export async function createSocket(options: SocketOptions = {}): Promise<SocketResult> {
  let sock: WASocket | null = null
  let reconnectAttempts = 0
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let stopped = false

  async function connect() {
    const { state, saveCreds } = await loadAuthState()
    const { version } = await fetchLatestBaileysVersion()

    logger.info({ version }, 'Baileys version loaded')

    sock = makeWASocket({
      version,
      auth: state,
      generateHighQualityLinkPreview: false,
      syncFullHistory: false,
      markOnlineOnConnect: false,
    })

    sock.ev.on('connection.update', handleConnectionUpdate)
    sock.ev.on('creds.update', saveCreds)

    options.onSocket?.(sock)
  }

  function scheduleReconnect() {
    if (stopped) return
    if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      logger.fatal('Max reconnect attempts reached, giving up')
      process.exit(1)
    }
    const delay = RECONNECT_DELAYS_MS[reconnectAttempts] ?? 80000
    reconnectAttempts++
    logger.info({ attempt: reconnectAttempts, delay }, 'Scheduling reconnect')
    reconnectTimer = setTimeout(async () => {
      reconnectTimer = null
      await connect()
    }, delay)
  }

  function handleConnectionUpdate(update: Partial<ConnectionState>) {
    const { connection, lastDisconnect, qr } = update

    if (qr) {
      logger.info('QR code generated, scan with WhatsApp')
      qrcode.generate(qr, { small: true })
      reconnectAttempts = 0
    }

    if (connection === 'close') {
      const statusCode = (lastDisconnect?.error as { output?: { statusCode?: number } })?.output
        ?.statusCode

      const fatalErrors = [DisconnectReason.loggedOut, DisconnectReason.badSession]

      const isRestartRequired =
        statusCode === DisconnectReason.restartRequired || statusCode === 515
      const isFatal = fatalErrors.includes(statusCode as DisconnectReason)

      logger.warn({ statusCode, isFatal, isRestartRequired }, 'Connection closed')

      if (isRestartRequired) {
        reconnectAttempts = 0
        scheduleReconnect()
        return
      }

      if (isFatal) {
        const authDir = path.resolve('auth')
        if (fs.existsSync(authDir)) {
          fs.rmSync(authDir, { recursive: true, force: true })
          logger.warn('Auth folder cleared due to fatal error')
        }
        logger.fatal({ statusCode }, 'Fatal connection error, restart and scan QR again')
        process.exit(1)
      }

      scheduleReconnect()
    }

    if (connection === 'open') {
      logger.info('WhatsApp connection opened')
      reconnectAttempts = 0
    }
  }

  async function start() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
    stopped = false
    logger.info('Starting Baileys socket connection')
    await connect()
  }

  function stop() {
    stopped = true
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
    sock?.end(undefined)
    logger.info('Baileys socket stopped')
  }

  return { getSocket: () => sock, start, stop }
}
