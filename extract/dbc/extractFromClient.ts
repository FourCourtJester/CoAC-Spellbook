import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { FS, MPQ } from '@wowserhq/stormjs'
import { orderArchives } from './archives.ts'

export interface ExtractResult {
  dataDir: string
  locale?: string
  /** Archives in load order, lowest priority first. */
  archives: string[]
  unrecognised: string[]
  /** For each requested file, the archive it came from, or undefined when no archive has it. */
  files: { name: string; archive?: string; bytes?: number }[]
  /** Archives outside the load order that also contain requested files. */
  alsoIn: { archive: string; files: string[] }[]
}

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

let mountCount = 0

/**
 * Extracts DBFilesClient/<name>.dbc for each name from the client's MPQ archives into `outDir`,
 * taking each file from the highest-priority archive that contains it (the copy the client uses).
 */
export async function extractDbcFromClient(clientDir: string, outDir: string, names: string[]): Promise<ExtractResult> {
  const dataDir = findDataDir(clientDir)
  const { order, locale, unrecognised } = orderArchives({ files: listMpqs(dataDir) })
  if (order.length === 0) throw new Error(`No recognised client archives in ${dataDir}`)

  // StormLib runs in WebAssembly with its own file system: mount the Data folder into it.
  const mountpoint = `/client${mountCount++}`
  FS.mkdir(mountpoint)
  FS.mount(FS.filesystems.NODEFS, { root: dataDir }, mountpoint)

  const opened: { path: string; mpq: MPQ }[] = []
  try {
    for (const path of order) opened.push({ path, mpq: await MPQ.open(`${mountpoint}/${path}`, 'r') })
    const highestFirst = [...opened].reverse()

    mkdirSync(outDir, { recursive: true })
    const files: ExtractResult['files'] = []
    for (const name of names) {
      const inner = `DBFilesClient\\${name}.dbc`
      const source = highestFirst.find(({ mpq }) => mpq.hasFile(inner))
      if (!source) {
        files.push({ name })
        continue
      }
      const file = source.mpq.openFile(inner)
      try {
        const data = file.read()
        writeFileSync(join(outDir, `${name}.dbc`), data)
        files.push({ name, archive: source.path, bytes: data.length })
      } finally {
        file.close()
      }
    }
    // Archives the stock load order skips (multi-letter patch names, subfolders) may still be
    // loaded by a customised client, so report any that contain the files we took.
    const alsoIn: ExtractResult['alsoIn'] = []
    for (const path of unrecognised) {
      let mpq: MPQ
      try {
        mpq = await MPQ.open(`${mountpoint}/${path}`, 'r')
      } catch {
        continue
      }
      try {
        const found = names.filter((n) => mpq.hasFile(`DBFilesClient\\${n}.dbc`))
        if (found.length) alsoIn.push({ archive: path, files: found.map((n) => `${n}.dbc`) })
      } finally {
        mpq.close()
      }
    }
    return { dataDir, ...(locale && { locale }), archives: order, unrecognised, files, alsoIn }
  } finally {
    for (const { mpq } of opened) mpq.close()
    FS.unmount(mountpoint)
  }
}
