import type { CommandContext } from '../commands/types.js'

export type Middleware = (ctx: CommandContext) => Promise<boolean>

export { banCheckMiddleware } from './ban-check.middleware.js'
export { disabledCommandMiddleware } from './disabled-command.middleware.js'

export async function runMiddleware(
  ctx: CommandContext,
  middlewares: Middleware[],
): Promise<boolean> {
  for (const mw of middlewares) {
    const ok = await mw(ctx)
    if (!ok) return false
  }
  return true
}
