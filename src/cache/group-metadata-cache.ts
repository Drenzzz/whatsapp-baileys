import { MemoryCache } from './memory-cache.js'
import type { WASocket, GroupMetadata } from 'baileys'
import { logger } from '../utils/logger.js'

const GROUP_METADATA_TTL_MS = 5 * 60 * 1000
const groupMetadataCache = new MemoryCache<GroupMetadata>(GROUP_METADATA_TTL_MS)

export async function getCachedGroupMetadata(sock: WASocket, groupJid: string): Promise<GroupMetadata | null> {
  const cached = groupMetadataCache.get(groupJid)
  if (cached) {
    return cached
  }

  try {
    const metadata = await sock.groupMetadata(groupJid)
    if (metadata) {
      groupMetadataCache.set(groupJid, metadata)
    }
    return metadata
  } catch (err) {
    logger.warn({ err, groupJid }, 'Failed to fetch group metadata')
    return null
  }
}

export function getAdminJids(metadata: GroupMetadata | null): string[] {
  if (!metadata) return []
  return metadata.participants
    .filter((p) => p.admin === 'admin' || p.admin === 'superadmin')
    .map((p) => p.id)
}

export function isBotAdmin(metadata: GroupMetadata | null, botJid: string): boolean {
  if (!metadata) return false
  return metadata.participants.some((p) => p.id === botJid && (p.admin === 'admin' || p.admin === 'superadmin'))
}

export function isUserAdmin(metadata: GroupMetadata | null, userJid: string): boolean {
  if (!metadata) return false
  return metadata.participants.some((p) => p.id === userJid && (p.admin === 'admin' || p.admin === 'superadmin'))
}
