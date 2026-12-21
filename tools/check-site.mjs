import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import catalog from '../agents.json' with { type: 'json' }
import { modulePath, scenes } from '../demo/gpu/effects/scenes.ts'
import pkg from '../package.json' with { type: 'json' }

const root = new URL('../site/dist/', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const base = '/' + pkg.name + '/'
const home = read('index.html')
const modules = read('modules/index.html')
const agents = read('agents/index.html')
const index = read('llms.txt')
const sitemap = read('sitemap.xml')

assert.deepEqual(JSON.parse(read('agents.json')), catalog)
assert.ok(home.includes('v' + pkg.version))
assert.ok(home.includes('All ' + catalog.modules.length + ' modules'))
assert.ok(home.includes('data-model="cube"'), 'Missing interactive cube')
assert.ok(home.includes('data-renderer'), 'Missing rendering mode control')
assert.ok(home.includes('data-backdrop'), 'Missing WebGPU hero background')
assert.ok(home.includes(base + 'art/backdrop.webp'), 'Missing hero background poster')
assert.ok(statSync(new URL('art/backdrop.webp', root)).size > 2000)
for (const view of ['assembly', 'exploded', 'blueprint']) {
  assert.ok(home.includes(base + 'art/' + view + '.webp'), 'Missing cube view: ' + view)
}
for (const [, group] of modules.matchAll(/<section data-group="([^"]+)"/g)) {
  assert.ok(home.includes('href="' + base + 'modules/#' + group + '"'), 'Missing family link: ' + group)
  assert.ok(home.includes('data-model="' + group + '"'), 'Missing interactive model: ' + group)
  assert.ok(home.includes(base + 'art/' + group + '.webp'), 'Missing family poster: ' + group)
}
for (const id of Object.keys(scenes)) {
  assert.ok(home.includes('href="#scene-' + id + '"') && home.includes('id="scene-' + id + '"'), 'Missing jump link: ' + id)
  for (const prefix of ['', 'thumb-', 'portrait-']) {
    const path = 'art/' + prefix + id + '.webp'
    assert.ok(home.includes(base + path), 'Missing scene image: ' + path)
    assert.ok(statSync(new URL(path, root)).size > 2000, 'Empty scene image: ' + path)
  }
  assert.ok(home.includes('data-landscape="' + id + '"'), 'Missing scene: ' + id)
}
const effects = Object.values(scenes).flatMap(scene => scene.dials.flatMap(d => d.module ? [modulePath(d.module)] : []))
assert.equal(new Set(effects).size, 276)
assert.ok(home.includes(Object.keys(scenes).length + ' scenes. ' + new Set(effects).size + ' modules.'))
for (const id of effects) {
  assert.ok(home.includes('href="' + base + 'snippets/' + id + '/"'), 'Missing scene recipe: ' + id)
}
for (const entry of catalog.modules) {
  const id = entry.import.slice(pkg.name.length + 1)
  const example = readFileSync(entry.example, 'utf8')
  const recipe = 'agents/' + id + '.json'
  const path = 'snippets/' + id + '/'
  const snippet = read(path + 'index.html')
  const demo = base + 'demos/index.html#' + id

  assert.equal(read(entry.example), example, entry.example)
  assert.deepEqual(JSON.parse(read(recipe)), { schemaVersion: catalog.schemaVersion, ...entry, code: example })
  assert.ok(index.includes(base + recipe + ')'), 'Missing from llms.txt: ' + id)
  assert.ok(sitemap.includes(base + path + '</loc>'), 'Missing sitemap entry: ' + id)
  assert.ok(agents.includes('href="' + base + recipe + '"'), 'Missing agent link: ' + id)
  assert.ok(modules.includes('href="' + base + path + '"'), 'Missing snippet link: ' + id)
  assert.ok(snippet.includes(entry.example), 'Missing source: ' + id)
  assert.ok(modules.includes('href="' + demo + '"'), 'Missing catalog demo: ' + id)
  assert.ok(snippet.includes('data-scene="' + id + '"') && snippet.includes('id="viewport"'), 'Missing live example: ' + id)
  assert.ok(!snippet.includes('Open live demo'), 'Live examples must run next to the source: ' + id)
  const dual = entry.requires.includes('WebGPU device') || effects.includes(id) && entry.requires.includes('WebGL 2 context')
  assert.equal(snippet.includes('data-renderer'), dual, 'Rendering modes: ' + id)
  if (entry.requires.includes('WebGL 2 context')) assert.ok(snippet.includes('WebGL 2'), id)
  if (entry.requires.includes('WebGPU device') || entry.requires.includes('WebGL 2 context')) {
    assert.ok(snippet.includes('art/demos/' + id.replaceAll('/', '-') + '.webp'), 'Missing fallback: ' + id)
  }
}

/** Catch broken absolute paths and missing assets before publishing to a project subdirectory. */
for (const file of readdirSync(root, { recursive: true })) {
  assert.ok(!file.includes('naga-wasm') && !file.includes('naga_bg'), 'Build-only shader compiler in site: ' + file)
  if (!file.endsWith('.html')) continue
  for (const [, link] of read(file).matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (link.startsWith('#') || /^(https:|data:)/.test(link)) continue
    const target = new URL(link, new URL(base + file, 'https://example.org'))
    assert.ok(target.pathname.startsWith(base), `${file} leaves the project path: ${link}`)
    const asset = target.pathname.slice(base.length) + (target.pathname.endsWith('/') ? 'index.html' : '')
    assert.ok(statSync(new URL(asset, root), { throwIfNoEntry: false })?.isFile(), `${file} → ${link}`)
  }
}
console.log(`Checked ${catalog.modules.length} modules, their public recipes, examples and internal links.`)
