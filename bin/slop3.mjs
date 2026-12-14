#!/usr/bin/env node
import { readFileSync } from 'node:fs'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const { schemaVersion, modules } = JSON.parse(read('agents.json'))
const [command = 'list', name, ...extra] = process.argv.slice(2)
const entry = modules.find(item => item.import === name || item.import === 'slop3.js/' + name)

if (command === 'list' && name === undefined) {
  console.log(JSON.stringify({ schemaVersion, modules: modules.map(({ import: path, task, requires }) =>
    ({ import: path, task, requires })) }, null, 2))
} else if (command === 'show' && entry && !extra.length) {
  console.log(JSON.stringify({ schemaVersion, ...entry, code: read(entry.example) }, null, 2))
} else if (command === 'glsl') {
  try {
    const { convert } = await import('./glsl.mjs')
    console.log(JSON.stringify(convert(name, extra)))
  } catch (error) {
    const message = error.code === 'ERR_MODULE_NOT_FOUND' ? 'Install naga-wasm@31.1.0 as a development dependency.' : error.message
    console.error(JSON.stringify({ error: message }))
    process.exitCode = 1
  }
} else if (command === 'bake') {
  try {
    const { bake } = await import('./bake.mjs')
    console.log(JSON.stringify(await bake(name, extra), null, 2))
  } catch (error) {
    console.error(JSON.stringify({ error: error.message }))
    process.exitCode = 1
  }
} else {
  console.error(JSON.stringify({ error: 'Use slop3 list, slop3 show <module>, slop3 glsl <file.wgsl> or slop3 bake <preset> --out <directory>.',
    choices: modules.map(item => item.import) }))
  process.exitCode = 1
}
