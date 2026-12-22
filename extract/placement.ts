import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join } from 'node:path'

/**
 * Finds where creatures that have no spawn row live. Raid bosses such as Nefarian or the Edge of
 * Madness bosses are summoned by scripts, so the `creature` table can't place them.
 */

/**
 * Maps creature script names (creature_template.ScriptName) to the instance script that owns
 * them (instance_template.script), by reading the server's C++ scripts.
 *
 * Each instance has a header that names its instance script (`#define BWLScriptName
 * "instance_blackwing_lair"`) and usually defines a registration macro
 * (`RegisterBlackwingLairCreatureAI`). A creature script belongs to an instance when it is
 * registered through that macro, or when it is registered in a file that includes that header.
 */
export function scriptInstances(serverDir: string): Map<string, string> {
  const roots = [join(serverDir, 'src/server/scripts')]
  const modulesDir = join(serverDir, 'modules')
  if (existsSync(modulesDir)) {
    for (const mod of readdirSync(modulesDir)) roots.push(join(modulesDir, mod, 'src'))
  }
  const files: { path: string; text: string }[] = []
  const walk = (dir: string) => {
    if (!existsSync(dir)) return
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) walk(path)
      else if (/\.(h|hpp|cpp)$/.test(name)) files.push({ path, text: readFileSync(path, 'utf8') })
    }
  }
  roots.forEach(walk)

  // Instance named by each file, and the registration macros defined alongside it.
  const fileInstance = new Map<string, string>()
  const macroInstance = new Map<string, string>()
  for (const { path, text } of files) {
    const named = /#define\s+\w+\s+"(instance_\w+)"/.exec(text)
    if (!named) continue
    fileInstance.set(basename(path), named[1]!)
    for (const m of text.matchAll(/#define\s+(Register\w+?(?:Creature|GameObject)AI)\s*\(/g)) {
      macroInstance.set(m[1]!, named[1]!)
    }
  }

  const result = new Map<string, string>()
  for (const { path, text } of files) {
    // Registrations through an instance's macro are unambiguous.
    for (const m of text.matchAll(/\b(Register\w+?CreatureAI)\s*\(\s*(\w+)\s*\)/g)) {
      const instance = macroInstance.get(m[1]!)
      if (instance) result.set(m[2]!, instance)
    }
    // Otherwise use the instance header the file includes (or the file itself, for instance scripts).
    let instance = fileInstance.get(basename(path))
    if (!instance) {
      for (const inc of text.matchAll(/#include\s+"([^"]+)"/g)) {
        instance = fileInstance.get(basename(inc[1]!))
        if (instance) break
      }
    }
    if (!instance) continue
    const names = [
      ...text.matchAll(/\bRegisterCreatureAI(?:WithFactory)?\s*\(\s*(\w+)/g),
      ...text.matchAll(/\bCreatureScript\s*\(\s*"(\w+)"/g),
      ...text.matchAll(/\bnew\s+(\w+)\s*\(\s*\)/g),
    ].map((m) => m[1]!)
    for (const name of names) if (!result.has(name)) result.set(name, instance)
  }
  return result
}

export interface SummonEdge {
  /** The summoned creature entry. */
  entry: number
  /** Where the summoner is: a creature entry, a gameobject entry, or a map directly. */
  summoner: { creature: number } | { object: number } | { map: number }
}

/**
 * Places creatures without spawns: first by their script's instance, then by whoever summons them,
 * repeating so chains of summons (a boss summoned by an unspawned event NPC) resolve.
 */
export function inferCreatureMaps(input: {
  creatureMaps: Map<number, Set<number>>
  objectMaps: Map<number, Set<number>>
  creatureScripts: Map<number, string>
  scriptInstance: Map<string, string>
  instanceMap: Map<string, number>
  summons: SummonEdge[]
}): Map<number, Set<number>> {
  const inferred = new Map<number, Set<number>>()
  const mapsOf = (entry: number) => input.creatureMaps.get(entry) ?? inferred.get(entry)
  const addMap = (entry: number, map: number) => {
    if (input.creatureMaps.has(entry)) return false
    let set = inferred.get(entry)
    if (!set) inferred.set(entry, (set = new Set()))
    if (set.has(map)) return false
    set.add(map)
    return true
  }

  for (const [entry, script] of input.creatureScripts) {
    const instance = input.scriptInstance.get(script)
    const map = instance !== undefined ? input.instanceMap.get(instance) : undefined
    if (map !== undefined) addMap(entry, map)
  }

  for (let pass = 0; pass < 6; pass++) {
    let changed = false
    for (const { entry, summoner } of input.summons) {
      const maps =
        'map' in summoner
          ? [summoner.map]
          : 'object' in summoner
            ? input.objectMaps.get(summoner.object)
            : mapsOf(summoner.creature)
      for (const map of maps ?? []) changed = addMap(entry, map) || changed
    }
    if (!changed) break
  }
  return inferred
}
