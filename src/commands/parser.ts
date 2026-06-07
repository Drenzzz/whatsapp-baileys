import { env } from '../config/env.js'

const MENTION_JID_REGEX = /@\d+/g

export interface ParsedCommand {
  prefix: string
  command: string
  args: string[]
  text: string
}

export function parseCommand(text: string, prefix?: string): ParsedCommand | null {
  const botPrefix = prefix || env.BOT_PREFIX
  const trimmed = text.trim()

  if (!trimmed.startsWith(botPrefix)) return null

  const withoutPrefix = trimmed.slice(botPrefix.length).trim()
  if (!withoutPrefix) return null

  const parts = withoutPrefix.split(/\s+/)
  const command = parts[0].toLowerCase()
  const args = parts.slice(1)
  const argsText = args.join(' ')

  return { prefix: botPrefix, command, args, text: argsText }
}

export function stripMentions(text: string): string {
  return text
    .replace(MENTION_JID_REGEX, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

export function extractMentionedJids(text: string): string[] {
  const matches = text.match(/@(\d{5,16})/g)
  if (!matches) return []
  return [...new Set(matches.map((m) => m.slice(1) + '@s.whatsapp.net'))]
}
