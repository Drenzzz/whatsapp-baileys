import path from 'node:path'
import { useMultiFileAuthState } from 'baileys'

const AUTH_DIR = path.resolve('auth')

export async function loadAuthState() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR)
  return { state, saveCreds }
}
