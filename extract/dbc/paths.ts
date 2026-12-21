/**
 * Turns a Windows path into its WSL equivalent when running on Linux:
 * "C:\Conquest of Azeroth\ConquestOfAzerothGame" -> "/mnt/c/Conquest of Azeroth/ConquestOfAzerothGame".
 * Forward slashes ("C:/Games") and trailing separators are accepted. Other paths pass through.
 */
export function toLocalPath(path: string, platform: NodeJS.Platform = process.platform): string {
  const trimmed = path.trim().replace(/^["']|["']$/g, '')
  if (platform === 'win32') return trimmed
  const m = /^([A-Za-z]):[\\/]+(.*)$/.exec(trimmed)
  if (!m) return trimmed
  const rest = m[2]!.replace(/[\\/]+/g, '/').replace(/\/$/, '')
  return `/mnt/${m[1]!.toLowerCase()}${rest ? `/${rest}` : ''}`
}

/**
 * Detects a Windows path whose backslashes the shell already removed, which happens when the path
 * isn't quoted: C:\Games\CoA arrives as "C:GamesCoA".
 */
export function looksUnquoted(path: string): boolean {
  return /^[A-Za-z]:[^\\/]/.test(path.trim())
}
