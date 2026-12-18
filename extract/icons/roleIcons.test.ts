import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { writeIcons } from './extractIcons.ts'
import { cropCell, DEFAULT_ROLE_COORDS, parseRoleCoords, roleIconReport, ROLE_TEXTURE, writeRoleIcons } from './roleIcons.ts'

/** An uncompressed BLP2 whose pixel at (x, y) is `pixel(x, y)` as BGRA. */
function blp(width: number, height: number, pixel: (x: number, y: number) => number[]): Uint8Array {
  const header = Buffer.alloc(148 + 1024)
  header.write('BLP2', 0, 'latin1')
  header.writeUInt32LE(1, 4)
  header[8] = 3
  header[9] = 8
  header.writeUInt32LE(width, 12)
  header.writeUInt32LE(height, 16)
  header.writeUInt32LE(header.length, 20)
  header.writeUInt32LE(width * height * 4, 84)
  const data = Buffer.alloc(width * height * 4)
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set(pixel(x, y), (y * width + x) * 4)
  return new Uint8Array(Buffer.concat([header, data]))
}

/** The PNG's width and height. */
const size = (file: string) => {
  const png = readFileSync(file)
  return [png.readUInt32BE(16), png.readUInt32BE(20)]
}

const LFG_LUA = `
function GetTexCoordsForRole(role)
	local textureHeight, textureWidth = 256, 256;
	local roleHeight, roleWidth = 67, 67;
	if ( role == "GUIDE" ) then
		return 0, 19/64, 1/64, 20/64;
	elseif ( role == "TANK" ) then
		return 0, 19/64, 22/64, 41/64;
	elseif ( role == "SUPPORT" ) then
		return 0.5, 0.75, 0.75, 1;
	else
		error("Unknown role: "..tostring(role));
	end
end
`

describe('role icons', () => {
  it("reads GetTexCoordsForRole's cells from the client's Lua", () => {
    const coords = parseRoleCoords(`local x = 1\n${LFG_LUA}\nfunction Other() if ( role == "HEALER" ) then return 1, 1, 1, 1 end end`)
    expect(coords).toEqual({ GUIDE: [0, 19 / 64, 1 / 64, 20 / 64], TANK: [0, 19 / 64, 22 / 64, 41 / 64], SUPPORT: [0.5, 0.75, 0.75, 1] })
    expect(parseRoleCoords('no roles here')).toEqual({})
  })

  it('cuts a cell in whole pixels, scaled to the texture', () => {
    const img = { width: 128, height: 128, rgba: new Uint8Array(128 * 128 * 4) }
    const cell = cropCell(img, DEFAULT_ROLE_COORDS.HEALER!)
    expect([cell.width, cell.height]).toEqual([33, 33])
    expect(() => cropCell(img, [0.9, 1.2, 0, 0.5])).toThrow(/outside/)
  })

  const sheet = blp(256, 256, (x, y) => [x, y, 0, 255])
  const icon = blp(4, 4, () => [0, 0, 255, 255])

  it("cuts each role from the role texture, where the client's Lua puts it", () => {
    const files: Record<string, Uint8Array> = {
      [ROLE_TEXTURE.toLowerCase()]: sheet,
      'interface\\framexml\\lfgframe.lua': new Uint8Array(Buffer.from(LFG_LUA)),
    }
    const dir = mkdtempSync(join(tmpdir(), 'roles-'))
    const result = writeRoleIcons(
      { search: (mask) => Object.keys(files).filter((f) => f.endsWith(mask.slice(-4).toLowerCase())), read: (p) => files[p.toLowerCase()] },
      dir,
    )
    expect(result.picked.map((p) => [p.role, p.size])).toEqual([
      ['tank', '76×76'],
      ['healer', '66×66'],
      ['damage', '66×66'],
      ['support', '64×64'],
    ])
    expect(result.luaFile).toBe('interface\\framexml\\lfgframe.lua')
    expect(result.supportLines).toHaveLength(1)
    expect(readdirSync(dir).sort()).toEqual(['role_damage.png', 'role_healer.png', 'role_support.png', 'role_tank.png'])
    // When the texture can't be read, the icons already written stay.
    const again = writeRoleIcons({ search: () => [], read: () => undefined }, dir)
    expect(again.written + again.unchanged).toBe(0)
    expect(again.picked.every((p) => /in no archive/.test(p.error ?? ''))).toBe(true)
    expect(size(join(dir, 'role_support.png'))).toEqual([64, 64])
    expect(roleIconReport(again)).toContain('| support | `Interface\\LFGFrame\\UI-LFG-ICON-ROLES (SUPPORT)` | not written')
  })

  it("uses CoAC's layout when the client's Lua doesn't say, and follows overrides", () => {
    const files: Record<string, Uint8Array> = { [ROLE_TEXTURE.toLowerCase()]: sheet, 'interface\\icons\\spell_holy_powerinfusion.blp': icon }
    const dir = mkdtempSync(join(tmpdir(), 'roles-'))
    const source = { search: () => [], read: (p: string) => files[p.toLowerCase()] }
    expect(writeRoleIcons(source, dir).picked.map((p) => p.size)).toEqual(['66×66', '66×66', '66×66', '66×66'])
    expect(writeRoleIcons(source, dir, { support: 'Interface\\Icons\\Spell_Holy_PowerInfusion' }).picked[3]).toMatchObject({
      source: 'Interface\\Icons\\Spell_Holy_PowerInfusion',
      size: '4×4',
    })
  })

  it("keeps the role icons when the icon step removes icons no longer used", () => {
    const dir = mkdtempSync(join(tmpdir(), 'roles-'))
    writeFileSync(join(dir, 'role_tank.png'), 'x')
    writeFileSync(join(dir, 'stale.png'), 'x')
    expect(writeIcons([], () => undefined, dir, ['role_tank.png']).removed).toBe(1)
    expect(readdirSync(dir)).toEqual(['role_tank.png'])
  })
})
