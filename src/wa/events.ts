import type { WASocket } from 'baileys'
import type { proto } from 'baileys'
import { normalizeMessage } from './normalizer.js'
import { MemoryCache } from '../cache/memory-cache.js'
import { createChildLogger } from '../utils/logger.js'

const logger = createChildLogger('wa:events')
import { dispatch } from '../commands/dispatcher.js'

const DEDUP_TTL_MS = 5 * 60 * 1000
const dedupCache = new MemoryCache<boolean>(DEDUP_TTL_MS)

const BOT_JID_STATUS = 'status@broadcast'

export function registerMessageEvents(sock: WASocket): void {
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return

    for (const rawMsg of messages) {
      await handleIncomingMessage(sock, rawMsg)
    }
  })

  logger.info('Message event handlers registered')
}

async function handleIncomingMessage(sock: WASocket, rawMsg: proto.IWebMessageInfo): Promise<void> {
  const key = rawMsg.key
  if (!key || !key.remoteJid) return

  if (key.fromMe) return
  if (key.remoteJid === BOT_JID_STATUS) return

  const msgId = key.id
  if (!msgId) return
  if (dedupCache.has(msgId)) return
  dedupCache.set(msgId, true)

  const msg = normalizeMessage(rawMsg)
  if (!msg) return

  if (!msg.text.trim()) return

  logger.info(
    { from: msg.sender, group: msg.groupJid, text: msg.text.slice(0, 80) },
    'Incoming message',
  )

  await dispatch(sock, msg)
}
