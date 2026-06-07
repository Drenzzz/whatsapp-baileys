import type { WASocket } from 'baileys'
import type { NormalizedMessage } from '../wa/types.js'
import { reply } from '../wa/send.js'
import { parseCommand } from './parser.js'
import { getCommand } from './registry.js'
import type { CommandContext } from './types.js'
import { createChildLogger, generateRunId } from '../utils/logger.js'

const logger = createChildLogger('cmd:dispatch')
import { env } from '../config/env.js'
import { runMiddleware } from '../middlewares/index.js'
import { permissionMiddleware } from '../middlewares/permission.middleware.js'
import { cooldownMiddleware } from '../middlewares/cooldown.middleware.js'
import { rateLimitMiddleware } from '../middlewares/ratelimit.middleware.js'
import { commandErrorBoundary } from './error-boundary.js'

export async function dispatch(sock: WASocket, msg: NormalizedMessage): Promise<void> {
  const parsed = parseCommand(msg.text)
  if (!parsed) return

  const cmd = getCommand(parsed.command)
  if (!cmd) return

  const runId = generateRunId()
  const runLogger = logger.child({ runId })

  const ctx = buildContext(sock, msg, parsed, cmd.name)

  const middlewares = [permissionMiddleware(cmd), cooldownMiddleware(cmd), rateLimitMiddleware(cmd)]

  const ok = await runMiddleware(ctx, middlewares)
  if (!ok) return

  const result = await commandErrorBoundary(ctx, () => cmd.execute(ctx))

  runLogger.info({
    command: ctx.commandName,
    user: ctx.userJid,
    group: ctx.groupJid,
    success: result.success,
    durationMs: result.durationMs,
    errorCode: result.errorCode,
  })
}

function buildContext(
  sock: WASocket,
  msg: NormalizedMessage,
  parsed: ReturnType<typeof parseCommand> & object,
  commandName: string,
): CommandContext {
  return {
    sock,
    message: msg,
    args: parsed.args,
    text: parsed.text,
    commandName,
    userJid: msg.sender,
    groupJid: msg.groupJid,
    isGroup: msg.isGroup,
    isAdmin: false,
    isBotAdmin: false,
    isOwner:
      msg.sender === env.OWNER_NUMBER + '@s.whatsapp.net' ||
      (env.OWNER_LID !== undefined && msg.sender === env.OWNER_LID),
    reply: (text: string) => reply(sock, msg, text),
  }
}
