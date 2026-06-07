import type { proto } from 'baileys'
import type { NormalizedMessage } from './types.js'

export function normalizeMessage(msg: proto.IWebMessageInfo): NormalizedMessage | null {
  const key = msg.key
  if (!key || !key.remoteJid) return null

  const from = key.remoteJid
  const sender = key.participant || key.remoteJid || ''
  const isGroup = from.endsWith('@g.us')
  const contextInfo = msg.message?.extendedTextMessage?.contextInfo
  const quotedMessage = contextInfo?.quotedMessage
  const isQuoted = !!quotedMessage
  const quotedText =
    quotedMessage?.conversation || quotedMessage?.extendedTextMessage?.text || undefined

  const { text, hasMedia, mediaType, mediaMimetype } = extractContent(msg.message)

  return {
    id: key.id || '',
    from,
    sender,
    senderName: '',
    text,
    isGroup,
    groupJid: isGroup ? from : undefined,
    isQuoted,
    quotedText,
    hasMedia,
    mediaType,
    mediaMimetype,
    timestamp: msg.messageTimestamp
      ? typeof msg.messageTimestamp === 'number'
        ? msg.messageTimestamp
        : Number(msg.messageTimestamp)
      : Date.now() / 1000,
    raw: msg,
  }
}

function extractContent(message: proto.IMessage | null | undefined): {
  text: string
  hasMedia: boolean
  mediaType?: string
  mediaMimetype?: string
} {
  if (!message) return { text: '', hasMedia: false }

  const conversation = message.conversation
  const extendedText = message.extendedTextMessage?.text
  const text = conversation || extendedText || ''

  if (message.imageMessage) {
    return {
      text,
      hasMedia: true,
      mediaType: 'image',
      mediaMimetype: message.imageMessage.mimetype || undefined,
    }
  }
  if (message.videoMessage) {
    return {
      text,
      hasMedia: true,
      mediaType: 'video',
      mediaMimetype: message.videoMessage.mimetype || undefined,
    }
  }
  if (message.audioMessage) {
    return {
      text,
      hasMedia: true,
      mediaType: 'audio',
      mediaMimetype: message.audioMessage.mimetype || undefined,
    }
  }
  if (message.documentMessage) {
    return {
      text,
      hasMedia: true,
      mediaType: 'document',
      mediaMimetype: message.documentMessage.mimetype || undefined,
    }
  }
  if (message.stickerMessage) {
    return {
      text,
      hasMedia: true,
      mediaType: 'sticker',
      mediaMimetype: message.stickerMessage.mimetype || undefined,
    }
  }

  return { text, hasMedia: false }
}
