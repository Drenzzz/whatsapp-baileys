import type { WASocket } from 'baileys'
import type { NormalizedMessage } from '../wa/types.js'
import { reply } from '../wa/send.js'
import { parseCommand } from './parser.js'
import { getCommand } from './registry.js'
import type { CommandContext } from './types.js'
import { logger } from '../utils/logger.js'
import { env } from '../config/env.js'
import { runMiddleware } from '../middlewares/index.js'
import { permissionMiddleware } from '../middlewares/permission.middleware.js'
import { cooldownMiddleware } from '../middlewares/cooldown.middleware.js'
import { rateLimitMiddleware } from '../middlewares/ratelimit.middleware.js'

export async function dispatch(sock: WASocket, msg: NormalizedMessage): Promise<void> {
  const parsed = parseCommand(msg.text)
  if (!parsed) return

  const cmd = getCommand(parsed.command)
  if (!cmd) return

  const ctx = buildContext(sock, msg, parsed, cmd.name)

  const middlewares = [permissionMiddleware(cmd), cooldownMiddleware(cmd), rateLimitMiddleware(cmd)]

  const ok = await runMiddleware(ctx, middlewares)
  if (!ok) return

  await executeCommand(ctx, cmd.execute)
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
    isOwner: msg.sender === env.OWNER_NUMBER + '@s.whatsapp.net',
    reply: (text: string) => reply(sock, msg, text),
  }
}

async function executeCommand(
  ctx: CommandContext,
  handler: (ctx: CommandContext) => Promise<void>,
): Promise<void> {
  const start = Date.now()
  try {
    await handler(ctx)
    const duration = Date.now() - start
    logger.info(
      { command: ctx.commandName, user: ctx.userJid, group: ctx.groupJid, duration },
      'Command executed',
    )
  } catch (err) {
    const duration = Date.now() - start
    logger.error(
      { command: ctx.commandName, user: ctx.userJid, group: ctx.groupJid, duration, err },
      'Command failed',
    )
    await ctx.reply('Terjadi kesalahan saat menjalankan command.').catch(() => {})
  }
}
