import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import catalog from '../agents.json' with { type: 'json' }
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
for (const view of ['assembly', 'exploded', 'blueprint']) {
  assert.ok(home.includes(base + 'art/' + view + '.webp'), 'Missing cube view: ' + view)
}
for (const [, group] of modules.matchAll(/<section data-group="([^"]+)"/g)) {
  assert.ok(home.includes('href="' + base + 'modules/#' + group + '"'), 'Missing family link: ' + group)
  assert.ok(home.includes('data-model="' + group + '"'), 'Missing interactive model: ' + group)
  assert.ok(home.includes(base + 'art/' + group + '.webp'), 'Missing family poster: ' + group)
}
for (const id of ['meadow', 'polar', 'caldera', 'forge', 'district', 'ocean', 'ruins', 'atrium', 'velocity']) {
  assert.ok(home.includes('href="#scene-' + id + '"') && home.includes('id="scene-' + id + '"'), 'Missing jump link: ' + id)
  assert.ok(home.includes(base + 'art/thumb-' + id + '.webp'), 'Missing thumbnail: ' + id)
  assert.ok(home.includes('data-landscape="' + id + '"'), 'Missing scene: ' + id)
  assert.ok(home.includes(base + 'art/' + id + '.webp'), 'Missing scene poster: ' + id)
}
const effects = [
  'aurora', 'moon', 'starfield', 'caustics', 'parallax',
  'flame-smoke', 'ocean-waves', 'sky-optics', 'volumetric-clouds', 'sun-shafts',
  'wind-grass', 'firefly-light', 'weather-particles', 'ground-mist', 'terrain-shadows',
  'aerial-perspective', 'emissive-tiles', 'fire-particles', 'surface-weather', 'screen-reflections',
  'volumetric-light', 'depth-of-field', 'atlas-tiles', 'surface-detail', 'screen-light',
  'bilateral-upsample', 'temporal-resolve', 'auto-exposure', 'heat-haze', 'motion-blur',
]
for (const slug of effects) {
  assert.ok(home.includes('href="' + base + 'snippets/webgpu/' + slug + '/"'), 'Missing scene recipe: ' + slug)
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
  if (entry.requires.includes('WebGPU device')) {
    assert.ok(snippet.includes('art/demos/' + id.replaceAll('/', '-') + '.webp'), 'Missing fallback: ' + id)
  }
}

/** Catch broken absolute paths and missing assets before publishing to a project subdirectory. */
for (const file of readdirSync(root, { recursive: true })) {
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
