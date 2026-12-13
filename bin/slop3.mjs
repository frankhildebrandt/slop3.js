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
} else {
  console.error(JSON.stringify({ error: 'Use slop3 list or slop3 show <module>.', choices: modules.map(item => item.import) }))
  process.exitCode = 1
}
