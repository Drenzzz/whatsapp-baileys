import type { WASocket } from 'baileys'
import type { proto } from 'baileys'

export type { WASocket } from 'baileys'
export {
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeWASocket,
} from 'baileys'
export { proto } from 'baileys'

export type SocketInstance = WASocket

export interface NormalizedMessage {
  id: string
  from: string
  sender: string
  senderName: string
  text: string
  isGroup: boolean
  groupJid?: string
  isQuoted: boolean
  quotedText?: string
  hasMedia: boolean
  mediaType?: string
  mediaMimetype?: string
  timestamp: number
  raw: proto.IWebMessageInfo
}
