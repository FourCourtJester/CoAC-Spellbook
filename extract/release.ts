/**
 * The data's release number: the server's live tag it was built from, and which of our builds of
 * that tag it is. `live-2026-11-28` gives `2026-11-28+1`, then `2026-11-28+2` when the data
 * changes on the same tag (a new export, an extraction fix, a phase opening), and `2026-12-05+1`
 * on the next tag. A second release the same day, `live-2026-11-28.2`, gives `2026-11-28.2+1`.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const LIVE_TAG = /^live-(\d{4}-\d{2}-\d{2}(?:\.\d+)?)$/

/** What a release is counted from: the last committed manifest. */
export interface PreviousData {
  dataVersion: string
  release?: string
  source?: { serverTag?: string }
}

/**
 * The release for data `dataVersion` built from `tag`. The same tag and data keep the previous
 * release; the same tag with other data counts up; a new tag starts at 1. Undefined without a live
 * tag (a build from a branch or a commit).
 */
export function releaseFor(tag: string | undefined, dataVersion: string, previous?: PreviousData): string | undefined {
  const base = tag && LIVE_TAG.exec(tag)?.[1]
  if (!base) return undefined
  if (previous?.source?.serverTag !== tag) return `${base}+1`
  if (previous.dataVersion === dataVersion && previous.release) return previous.release
  const n = Number(/\+(\d+)$/.exec(previous.release ?? '')?.[1] ?? 0)
  return `${base}+${n + 1}`
}

/** The newest live tag the server checkout has on `commit` (data:fetch tags what it checks out). */
export function liveTagAt(serverDir: string, commit: string): string | undefined {
  try {
    const out = execFileSync('git', ['-C', serverDir, 'tag', '--points-at', commit, '--list', 'live-*'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    return out
      .split('\n')
      .map((t) => t.trim())
      .filter((t) => LIVE_TAG.test(t))
      .sort()
      .at(-1)
  } catch {
    return undefined
  }
}

/**
 * The manifest as last committed, so trying a `--phase` or rerunning doesn't count up twice; the
 * one on disk when the output isn't in git.
 */
export function previousManifest(outDir: string): PreviousData | undefined {
  const path = join(outDir, 'manifest.json')
  try {
    return JSON.parse(execFileSync('git', ['show', `HEAD:./${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })) as PreviousData
  } catch {
    try {
      return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as PreviousData) : undefined
    } catch {
      return undefined
    }
  }
}
