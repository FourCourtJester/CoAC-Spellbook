import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { openClient } from './clientArchives.ts'
import { type ClientUi, scanClientUi } from './clientUi.ts'

export { findDataDir } from './clientArchives.ts'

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
  /** Class colours and icons found in the client, also written to client-ui.json. */
  ui: ClientUi
}

/**
 * Extracts DBFilesClient/<name>.dbc for each name from the client's MPQ archives into `outDir`,
 * taking each file from the highest-priority archive that contains it (the copy the client uses).
 */
export async function extractDbcFromClient(clientDir: string, outDir: string, names: string[]): Promise<ExtractResult> {
  const client = await openClient(clientDir)
  try {
    mkdirSync(outDir, { recursive: true })
    const files: ExtractResult['files'] = []
    for (const name of names) {
      const found = client.read(`DBFilesClient\\${name}.dbc`)
      if (!found) {
        files.push({ name })
        continue
      }
      writeFileSync(join(outDir, `${name}.dbc`), found.data)
      files.push({ name, archive: found.archive, bytes: found.data.length })
    }
    // Archives the stock load order skips (multi-letter patch names, subfolders) may still be
    // loaded by a customised client, so report any that contain the files we took.
    const alsoIn = (await client.alsoIn(names.map((n) => `DBFilesClient\\${n}.dbc`))).map(({ archive, files }) => ({
      archive,
      files: files.map((f) => f.slice('DBFilesClient\\'.length)),
    }))
    const ui = scanClientUi(client)
    writeFileSync(join(outDir, 'client-ui.json'), JSON.stringify(ui, null, 2) + '\n')
    const { dataDir, locale, archives, unrecognised } = client
    return { dataDir, ...(locale && { locale }), archives, unrecognised, files, alsoIn, ui }
  } finally {
    client.close()
  }
}
