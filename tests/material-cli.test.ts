import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { crc32, inflateSync } from 'node:zlib'
import { expect, onTestFinished, test } from 'vitest'
import { bakeMaterial } from '../src/materials.js'
import { marble } from '../src/materials/presets.js'

function directory() {
  const root = mkdtempSync(join(tmpdir(), 'slop3-material-'))
  onTestFinished(() => rmSync(root, { recursive: true, force: true }))
  return root
}

const run = (...args: string[]) => spawnSync(process.execPath, ['bin/slop3.mjs', 'bake', ...args], { encoding: 'utf8' })

/** Check PNG framing, checksums and pixels independently from the CLI's encoder. */
function checkPng(file: string, expected: Uint8ClampedArray, width: number, height: number) {
  const png = readFileSync(file)
  const stride = expected.length / height
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
  expect(png.readUInt32BE(16)).toBe(width)
  expect(png.readUInt32BE(20)).toBe(height)
  expect(png[24]).toBe(8)
  expect(png[25]).toBe(stride === width ? 0 : 6)
  const compressed = []
  for (let start = 8; start < png.length;) {
    const end = start + 8 + png.readUInt32BE(start)
    expect(crc32(png.subarray(start + 4, end))).toBe(png.readUInt32BE(end))
    if (png.toString('ascii', start + 4, start + 8) === 'IDAT') compressed.push(png.subarray(start + 8, end))
    start = end + 4
  }
  expect(png.toString('ascii', png.length - 8, png.length - 4)).toBe('IEND')
  const rows = inflateSync(Buffer.concat(compressed))
  expect(rows.length).toBe((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    const start = (stride + 1) * y
    expect(rows[start]).toBe(0)
    const row = Buffer.from(expected.subarray(y * stride, (y + 1) * stride))
    expect(rows.subarray(start + 1, start + 1 + stride).equals(row)).toBe(true)
  }
}

test('offline bake preserves all bytes across strip boundaries and emits only requested maps', () => {
  const out = join(directory(), 'marble')
  const width = 71, height = 137, seed = -9, scale = 2
  const maps = ['color', 'normal', 'orm', 'height'] as const
  const cli = run('marble', '--size', '71x137', '--seed', '-9', '--scale', '2', '--maps', maps.join(','), '--out', out)
  expect(cli.status, cli.stderr).toBe(0)
  const manifest = JSON.parse(cli.stdout)
  expect(manifest).toMatchObject({ preset: 'marble', width, height, seed, scale })
  expect(readdirSync(out).sort()).toEqual(maps.map(name => name + '.png').sort())
  const expected = bakeMaterial(marble({ seed, scale }), { width, height, maps })
  for (const name of maps) checkPng(manifest.files[name], expected[name], width, height)
})

test('a name collision leaves existing maps intact and removes only the new files', () => {
  const out = directory()
  writeFileSync(join(out, 'normal.png'), 'original')
  const result = run('oak', '--size', '8', '--out', out)
  expect(result.status).toBe(1)
  expect(JSON.parse(result.stderr).error).toContain('EEXIST')
  expect(readdirSync(out)).toEqual(['normal.png'])
  expect(readFileSync(join(out, 'normal.png'), 'utf8')).toBe('original')
})

test('invalid options and untrusted names cannot create files', () => {
  const out = join(directory(), 'out')
  for (const args of [
    ['../marble'], ['constructor'], ['marble', '--maps', '../color'], ['marble', '--maps', 'color,color'],
    ['marble', '--size', '0'], ['marble', '--size', '32x16385'], ['marble', '--seed', '4.5'],
    ['marble', '--scale', '0'], ['marble', '--out', out], ['marble', '--unknown', '1'],
  ]) {
    const result = run(...args, '--out', out)
    expect(result.status).toBe(1)
    expect(JSON.parse(result.stderr).error).toBeTruthy()
  }
  expect(run('marble').status).toBe(1)
  expect(existsSync(out)).toBe(false)
})
