import type { WASocket } from 'baileys'
import { downloadContentFromMessage } from 'baileys'
import type { proto } from 'baileys'
import type { NormalizedMessage } from './types.js'

export async function reply(sock: WASocket, msg: NormalizedMessage, text: string): Promise<void> {
  await sock.sendMessage(msg.from, { text }, { quoted: msg.raw })
}

export async function sendTo(sock: WASocket, jid: string, text: string): Promise<void> {
  await sock.sendMessage(jid, { text })
}

export async function sendImage(
  sock: WASocket,
  jid: string,
  buffer: Buffer,
  caption?: string,
): Promise<void> {
  await sock.sendMessage(jid, { image: buffer, caption })
}

export async function sendVideo(
  sock: WASocket,
  jid: string,
  buffer: Buffer,
  caption?: string,
): Promise<void> {
  await sock.sendMessage(jid, { video: buffer, caption })
}

export async function sendAudio(sock: WASocket, jid: string, buffer: Buffer): Promise<void> {
  await sock.sendMessage(jid, { audio: buffer, mimetype: 'audio/mpeg' })
}

export async function sendSticker(sock: WASocket, jid: string, buffer: Buffer): Promise<void> {
  await sock.sendMessage(jid, { sticker: buffer })
}

export async function sendDocument(
  sock: WASocket,
  jid: string,
  buffer: Buffer,
  fileName: string,
  mimetype: string,
): Promise<void> {
  await sock.sendMessage(jid, { document: buffer, fileName, mimetype })
}

export async function downloadMedia(msg: proto.IWebMessageInfo): Promise<Buffer | null> {
  const message = msg.message
  if (!message) return null

  const mediaMessage =
    message.imageMessage ||
    message.videoMessage ||
    message.audioMessage ||
    message.documentMessage ||
    message.stickerMessage

  if (!mediaMessage) return null

  const stream = await downloadContentFromMessage(
    mediaMessage,
    (mediaMessage.mimetype || 'media').split(';')[0] as
      | 'image'
      | 'video'
      | 'audio'
      | 'document'
      | 'sticker',
  )
  let buffer = Buffer.alloc(0)
  for await (const chunk of stream) {
    buffer = Buffer.concat([buffer, chunk])
  }
  return buffer
}
