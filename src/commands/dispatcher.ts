import type { WASocket } from 'baileys'
import type { NormalizedMessage } from '../wa/types.js'
import { reply } from '../wa/send.js'
import { parseCommand } from './parser.js'
import { getCommand } from './registry.js'
import type { CommandContext } from './types.js'
import { createChildLogger, generateRunId } from '../utils/logger.js'

const logger = createChildLogger('cmd:dispatch')
import { env } from '../config/env.js'
import { runMiddleware, banCheckMiddleware, disabledCommandMiddleware } from '../middlewares/index.js'
import { permissionMiddleware } from '../middlewares/permission.middleware.js'
import { cooldownMiddleware } from '../middlewares/cooldown.middleware.js'
import { rateLimitMiddleware } from '../middlewares/ratelimit.middleware.js'
import { commandErrorBoundary } from './error-boundary.js'
import { getCachedGroupMetadata, getAdminJids, isBotAdmin as isBotAdminCheck } from '../cache/group-metadata-cache.js'
import { upsertUser, updateXp } from '../db/repositories/user.repo.js'

export async function dispatch(sock: WASocket, msg: NormalizedMessage): Promise<void> {
  const parsed = parseCommand(msg.text)
  if (!parsed) return

  const cmd = getCommand(parsed.command)
  if (!cmd) return

  const runId = generateRunId()
  const runLogger = logger.child({ runId })

  const ctx = await buildContext(sock, msg, parsed, cmd.name)

  const middlewares = [banCheckMiddleware, disabledCommandMiddleware, permissionMiddleware(cmd), cooldownMiddleware(cmd), rateLimitMiddleware(cmd)]

  const ok = await runMiddleware(ctx, middlewares)
  if (!ok) return

  const result = await commandErrorBoundary(ctx, () => cmd.execute(ctx))

  if (result.success) {
    upsertUser(ctx.userJid)
    const xpGain = Math.floor(Math.random() * 5) + 1
    updateXp(ctx.userJid, xpGain)
  }

  runLogger.info({
    command: ctx.commandName,
    user: ctx.userJid,
    group: ctx.groupJid,
    success: result.success,
    durationMs: result.durationMs,
    errorCode: result.errorCode,
  })
}

async function buildContext(
  sock: WASocket,
  msg: NormalizedMessage,
  parsed: ReturnType<typeof parseCommand> & object,
  commandName: string,
): Promise<CommandContext> {
  const isOwner =
    msg.sender === env.OWNER_NUMBER + '@s.whatsapp.net' ||
    (env.OWNER_LID !== undefined && msg.sender === env.OWNER_LID)

  let isAdmin = false
  let isBotAdmin = false

  if (msg.isGroup && msg.groupJid) {
    const metadata = await getCachedGroupMetadata(sock, msg.groupJid)
    const adminJids = getAdminJids(metadata)
    isAdmin = adminJids.includes(msg.sender)

    const botJid = sock.user?.id ?? ''
    isBotAdmin = isBotAdminCheck(metadata, botJid)
  }

  return {
    sock,
    message: msg,
    args: parsed.args,
    text: parsed.text,
    commandName,
    userJid: msg.sender,
    groupJid: msg.groupJid,
    isGroup: msg.isGroup,
    isAdmin,
    isBotAdmin,
    isOwner,
    reply: (text: string) => reply(sock, msg, text),
  }
}
