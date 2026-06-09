import { registerCommand } from './registry.js'
import { pingCommand, runtimeCommand, helpCommand } from './core/ping.command.js'
import { menuCommand } from './core/menu.command.js'
import { statusCommand } from './core/status.command.js'
import { weatherCommand } from './utility/weather.command.js'
import { profileCommand } from './utility/profile.command.js'
import { leaderboardCommand } from './utility/leaderboard.command.js'

export function registerAllCommands(): void {
  registerCommand(pingCommand)
  registerCommand(runtimeCommand)
  registerCommand(helpCommand)
  registerCommand(menuCommand)
  registerCommand(statusCommand)
  registerCommand(weatherCommand)
  registerCommand(profileCommand)
  registerCommand(leaderboardCommand)
}
