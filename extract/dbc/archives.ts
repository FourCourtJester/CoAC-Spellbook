/**
 * The 3.3.5 client's MPQ load order. Later archives override earlier ones, so a DBC file is taken
 * from the last archive in this order that contains it.
 *
 *   1. Base archives: common, common-2, expansion, lichking.
 *   2. Locale archives in Data/<locale>/: locale, speech, expansion-locale, lichking-locale, ...
 *   3. Blizzard patches: patch, patch-2, patch-3, then the locale's patch-<locale>, -2, -3.
 *   4. Custom patches (what private realms such as CoAC ship): Data/patch-4..9 then patch-A..Z,
 *      then the locale's patch-<locale>-4..9 and -A..Z.
 *
 * Archives this doesn't recognise are reported, not used.
 */

export interface ArchiveListing {
  /** Paths relative to the Data folder, using "/" separators, for example "enUS/patch-enUS-2.MPQ". */
  files: string[]
}

export interface OrderedArchives {
  /** Archives in load order, lowest priority first. */
  order: string[]
  locale?: string
  /** .MPQ files found but not part of the load order. */
  unrecognised: string[]
}

const CUSTOM_SUFFIXES = [...'456789', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']

export function orderArchives(listing: ArchiveListing): OrderedArchives {
  const mpqs = listing.files.filter((f) => /\.mpq$/i.test(f))
  // Case-insensitive lookup, since Windows doesn't care about case and archives vary.
  const byLower = new Map(mpqs.map((f) => [f.toLowerCase(), f]))
  const find = (path: string) => byLower.get(path.toLowerCase())

  const locale = mpqs
    .map((f) => /^([a-z]{2}[A-Z]{2})\//.exec(f)?.[1])
    .find((l): l is string => l !== undefined)

  const wanted: string[] = ['common.MPQ', 'common-2.MPQ', 'expansion.MPQ', 'lichking.MPQ']
  if (locale) {
    for (const base of ['locale', 'speech', 'expansion-locale', 'expansion-speech', 'lichking-locale', 'lichking-speech']) {
      wanted.push(`${locale}/${base}-${locale}.MPQ`)
    }
  }
  wanted.push('patch.MPQ', 'patch-2.MPQ', 'patch-3.MPQ')
  if (locale) wanted.push(`${locale}/patch-${locale}.MPQ`, `${locale}/patch-${locale}-2.MPQ`, `${locale}/patch-${locale}-3.MPQ`)
  for (const s of CUSTOM_SUFFIXES) wanted.push(`patch-${s}.MPQ`)
  if (locale) for (const s of CUSTOM_SUFFIXES) wanted.push(`${locale}/patch-${locale}-${s}.MPQ`)

  const order: string[] = []
  const used = new Set<string>()
  for (const w of wanted) {
    const actual = find(w)
    if (actual && !used.has(actual.toLowerCase())) {
      order.push(actual)
      used.add(actual.toLowerCase())
    }
  }
  return {
    order,
    ...(locale && { locale }),
    unrecognised: mpqs.filter((f) => !used.has(f.toLowerCase())).sort(),
  }
}
