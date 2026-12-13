import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const run = (...args: string[]) => spawnSync(process.execPath, ['bin/slop3.mjs', ...args], { encoding: 'utf8' })
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const entries = read('agents.json').modules as { import: string, exports: string[], example: string }[]

test('agent catalog covers exactly the public runtime entry points', () => {
  const paths = Object.keys(read('package.json').exports).filter(key => !key.endsWith('.json'))
  const names = entries.map(entry => entry.import)
  expect(names.slice().sort()).toEqual(paths.map(path => 'slop3.js' + path.slice(1)).sort())
  const list = run('list')
  expect(list.status).toBe(0)
  expect(JSON.parse(list.stdout).modules.map((item: { import: string }) => item.import)).toEqual(names)
})

test.each(entries)('returns the real exports and checked recipe for $import', async entry => {
  const result = run('show', entry.import)
  expect(result.status).toBe(0)
  const recipe = JSON.parse(result.stdout)
  expect(recipe.code).toBe(readFileSync(entry.example, 'utf8'))
  expect(recipe.code).toContain("from '" + entry.import + "'")
  const module = await import(entry.import)
  expect(Object.keys(module).sort()).toEqual([...entry.exports].sort())
})

test('unknown paths return choices without reading arbitrary files', () => {
  const result = run('show', '../package.json')
  expect(result.status).toBe(1)
  expect(JSON.parse(result.stderr).choices).toContain('slop3.js/frustum')
})
