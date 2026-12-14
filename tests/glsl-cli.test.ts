import { spawnSync } from 'node:child_process'
import { expect, test } from 'vitest'

const convert = (input: string, ...args: string[]) =>
  spawnSync(process.execPath, ['bin/slop3.mjs', 'glsl', '-', ...args], { input, encoding: 'utf8' })

const material = `
  @group(0) @binding(0) var<uniform> tint: vec4f;
  @group(0) @binding(1) var color: texture_2d<f32>;
  @group(0) @binding(2) var linear: sampler;
  @vertex fn quad(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
    return vec4f(f32(i), 0., 0., 1.);
  }
  @fragment fn fragment(@builtin(position) p: vec4f) -> @location(0) vec4f {
    return tint * textureSampleLevel(color,linear,p.xy / 512.,0.);
  }
`

test('convert one WGSL pipeline into a WebGL 2 shader pair and its original bindings', () => {
  const result = convert(material, '--vertex', 'quad')
  expect(result.status, result.stderr).toBe(0)
  const { vertex, fragment, blocks, textures } = JSON.parse(result.stdout)
  expect(vertex).toMatch(/^#version 300 es/)
  expect(fragment).toMatch(/^#version 300 es/)
  expect(Object.values(blocks)).toEqual([0])
  expect(Object.values(textures)).toEqual([[1, 2]])
  for (const name of [...Object.keys(blocks), ...Object.keys(textures)]) expect(fragment).toContain(name)
})

test('preserve raw depth reads in WebGL and require explicit levels for probes', () => {
  const depth = material.replace('color: texture_2d<f32>', 'color: texture_depth_2d')
    .replace('textureSampleLevel(color,linear,p.xy / 512.,0.)', 'textureLoad(color, vec2i(p.xy), 0)')
  const raw = convert(depth, '--vertex', 'quad', '--offscreen')
  expect(raw.status, raw.stderr).toBe(0)
  expect(Object.values(JSON.parse(raw.stdout).textures)).toEqual([[1]])
  expect(JSON.parse(raw.stdout).fragment).not.toContain('slopHeight')
  const probe = material.replace('return tint *', 'return f32(textureNumLevels(color)) * tint *')
  expect(convert(probe, '--vertex', 'quad').status).toBe(1)
  expect(convert(probe, '--vertex', 'quad', '--levels', 'color=7').status).toBe(0)
  expect(convert(probe, '--vertex', 'quad', '--levels', 'color=0').status).toBe(1)
})

test('reject missing stages, unsupported groups and malformed mip counts with a CLI diagnostic', () => {
  const cases = [
    convert(material),
    convert(material.replaceAll('@group(0)', '@group(1)'), '--vertex', 'quad'),
    convert(material, '--vertex', 'quad', '--levels', 'not-found=4'),
    convert(material, '--vertex', 'quad', '--unknown'),
  ]
  for (const result of cases) {
    expect(result.status).toBe(1)
    expect(result.stdout).toBe('')
    expect(JSON.parse(result.stderr).error.length).toBeGreaterThan(0)
  }
})
