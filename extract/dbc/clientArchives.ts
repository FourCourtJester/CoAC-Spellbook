import { existsSync, readdirSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { FS, MPQ } from '@wowserhq/stormjs'
import { orderArchives } from './archives.ts'

/** The client's Data folder, given either the client folder or the Data folder itself. */
export function findDataDir(clientDir: string): string {
  const candidates = [join(clientDir, 'Data'), join(clientDir, 'data'), clientDir]
  const found = candidates.find((d) => existsSync(d) && readdirSync(d).some((f) => /\.mpq$/i.test(f)))
  if (!found) throw new Error(`No MPQ archives found in ${clientDir} or its Data folder`)
  return found
}

function listMpqs(dataDir: string): string[] {
  const out: string[] = []
  const walk = (dir: string, depth: number) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) {
        if (depth < 1) walk(path, depth + 1)
      } else if (/\.mpq$/i.test(name)) {
        out.push(relative(dataDir, path).split(sep).join('/'))
      }
    }
  }
  walk(dataDir, 0)
  return out
}

export interface ClientArchives {
  dataDir: string
  locale?: string
  /** Archives in load order, lowest priority first. */
  archives: string[]
  /** Archives the stock load order doesn't use. */
  unrecognised: string[]
  /** A file (inner path such as `DBFilesClient\Spell.dbc`) from the highest-priority archive that has it. */
  read(inner: string): { data: Uint8Array; archive: string } | undefined
  /** Names of the files matching `mask` (StormLib wildcards) in any archive of the load order. */
  search(mask: string): string[]
  /** Archives outside the load order that contain any of the files, with the ones they contain. */
  alsoIn(inners: string[]): Promise<{ archive: string; files: string[] }[]>
  close(): void
}

let mountCount = 0

/**
 * Opens a client's MPQ archives in the client's load order, so each file can be read from the
 * highest-priority archive that contains it: the copy the game itself uses.
 */
export async function openClient(clientDir: string): Promise<ClientArchives> {
  const dataDir = findDataDir(clientDir)
  const { order, locale, unrecognised } = orderArchives({ files: listMpqs(dataDir) })
  if (order.length === 0) throw new Error(`No recognised client archives in ${dataDir}`)

  // StormLib runs in WebAssembly with its own file system: mount the Data folder into it.
  const mountpoint = `/client${mountCount++}`
  FS.mkdir(mountpoint)
  FS.mount(FS.filesystems.NODEFS, { root: dataDir }, mountpoint)

  const opened: { path: string; mpq: MPQ }[] = []
  const close = () => {
    for (const { mpq } of opened) mpq.close()
    opened.length = 0
    FS.unmount(mountpoint)
  }
  try {
    for (const path of order) opened.push({ path, mpq: await MPQ.open(`${mountpoint}/${path}`, 'r') })
  } catch (err) {
    close()
    throw err
  }
  const highestFirst = [...opened].reverse()

  return {
    dataDir,
    ...(locale && { locale }),
    archives: order,
    unrecognised,
    read(inner) {
      const source = highestFirst.find(({ mpq }) => mpq.hasFile(inner))
      if (!source) return undefined
      const file = source.mpq.openFile(inner)
      try {
        // read() returns a view of StormLib's memory, which closing the file frees: copy it.
        return { data: file.read().slice(), archive: source.path }
      } finally {
        file.close()
      }
    },
    search(mask) {
      const names = new Map<string, string>()
      for (const { mpq } of opened) {
        let found: { fileName: string }[]
        try {
          found = mpq.search(mask)
        } catch {
          continue // an archive without a file list can't be searched
        }
        for (const f of found) if (!names.has(f.fileName.toLowerCase())) names.set(f.fileName.toLowerCase(), f.fileName)
      }
      return [...names.values()].sort()
    },
    async alsoIn(inners) {
      const out: { archive: string; files: string[] }[] = []
      for (const path of unrecognised) {
        let mpq: MPQ
        try {
          mpq = await MPQ.open(`${mountpoint}/${path}`, 'r')
        } catch {
          continue
        }
        try {
          const found = inners.filter((n) => mpq.hasFile(n))
          if (found.length) out.push({ archive: path, files: found })
        } finally {
          mpq.close()
        }
      }
      return out
    },
    close,
  }
}
