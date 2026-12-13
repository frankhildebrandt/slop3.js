import { mkdirSync, openSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { bakeMaterial, materialStrips } from '../dist/materials.js'
import * as presets from '../dist/materials/presets.js'
import { PngWriter } from './png.mjs'

function options(args) {
  const values = { size: '1024', seed: '0', scale: '1', maps: 'color,normal,orm', out: '' }
  const seen = new Set()
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i], key = flag.slice(2), value = args[i + 1]
    if (!flag.startsWith('--') || !Object.hasOwn(values, key) || seen.has(key)) {
      throw new Error('Unknown or repeated option: ' + flag)
    }
    if (!value || value.startsWith('--')) throw new Error('Missing value for ' + flag)
    seen.add(key)
    values[key] = value
  }
  if (!values.out) throw new Error('Specify a destination with --out <directory>.')
  const [width, height = width] = values.size.split('x').map(Number)
  if (!/^\d+(x\d+)?$/.test(values.size) || Math.min(width, height) < 1 || Math.max(width, height) > 16384) {
    throw new Error('Expected --size N or WxH with dimensions from 1 to 16384.')
  }
  if (!/^-?\d+$/.test(values.seed) || !/^\d+$/.test(values.scale)) throw new Error('Expected integer seed and scale.')
  return { width, height, seed: Number(values.seed), scale: Number(values.scale), maps: values.maps.split(','), out: values.out }
}

/** Validate map names and channel counts with the baker before deriving any file paths. */
export async function bake(preset, args) {
  if (!Object.hasOwn(presets, preset)) throw new Error('Choose a preset: ' + Object.keys(presets).join(', '))
  const { width, height, seed, scale, maps, out } = options(args)
  const sample = presets[preset]({ seed, scale })
  const layout = bakeMaterial(sample, { width: 1, maps })
  const files = Object.fromEntries(maps.map(map => [map, join(out, map + '.png')]))
  mkdirSync(out, { recursive: true })
  const writers = new Map()
  try {
    for (const map of maps) {
      const fd = openSync(files[map], 'wx')
      writers.set(map, new PngWriter(fd, width, height, layout[map].length))
    }
    for (const strip of materialStrips(sample, { width, height, maps }, 64)) {
      await Promise.all(maps.map(map => writers.get(map).write(strip.maps[map], strip.rows)))
    }
    await Promise.all(maps.map(map => writers.get(map).finish()))
    return { preset, width, height, seed, scale, files }
  } catch (error) {
    await Promise.all(Array.from(writers.values(), writer => writer.abort()))
    for (const map of writers.keys()) unlinkSync(files[map])
    throw error
  }
}
