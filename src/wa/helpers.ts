import type { WASocket } from 'baileys'

export async function getGroupMetadata(sock: WASocket, groupJid: string) {
  try {
    return await sock.groupMetadata(groupJid)
  } catch {
    return null
  }
}
