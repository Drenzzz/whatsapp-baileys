import type { Command, CommandCategory } from './types.js'
import { createChildLogger } from '../utils/logger.js'

const logger = createChildLogger('cmd:registry')

const commands = new Map<string, Command>()

export function registerCommand(cmd: Command): void {
  if (commands.has(cmd.name)) {
    logger.warn({ command: cmd.name }, 'Command already registered, overwriting')
  }
  commands.set(cmd.name, cmd)

  if (cmd.aliases) {
    for (const alias of cmd.aliases) {
      commands.set(alias, cmd)
    }
  }
}

export function getCommand(name: string): Command | undefined {
  return commands.get(name)
}

export function getAllCommands(): Command[] {
  const seen = new Set<string>()
  const unique: Command[] = []
  for (const cmd of commands.values()) {
    if (!seen.has(cmd.name)) {
      seen.add(cmd.name)
      unique.push(cmd)
    }
  }
  return unique
}

export function getCommandsByCategory(category: CommandCategory): Command[] {
  return getAllCommands().filter((cmd) => cmd.category === category)
}

export function getCommandCount(): number {
  return getAllCommands().length
}
