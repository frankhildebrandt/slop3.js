import { expect, test } from 'vitest'
import { hasRendererChoice } from '../demo/metadata.js'
import { demos, recipe, runtime } from '../demo/catalog.js'
import { initial, modulePath, previewValues, scenes } from '../demo/gpu/effects/scenes.js'

test('all scene controls point to public examples and every preview override has a matching control', () => {
  const linked = new Set<string>()
  const controls = new Set<string>()
  const all = Object.values(scenes)
  expect(all.filter(scene => scene.language === 'glsl')).toHaveLength(25)
  expect(all.filter(scene => scene.language !== 'glsl')).toHaveLength(57)
  for (const scene of all) {
    const defaults = initial(scene)
    for (const { module } of scene.dials) {
      if (!module) continue
      const path = modulePath(module)
      const demo = demos.find(item => item.id === path)
      expect(demo, path).toBeDefined()
      expect(hasRendererChoice(recipe(demo!)), path).toBe(runtime(demo!) !== 'CPU')
      if (scene.language === 'glsl') {
        expect(path).toMatch(/^webgl\//)
        expect(runtime(demo!)).toBe('WebGL 2')
      }
      if (!module.includes('/')) expect(runtime(demo!)).toBe('WebGPU')
      expect(linked.has(path), path).toBe(false)
      linked.add(path)
      controls.add(module)
      const values = initial(scene, module)
      expect(values.length).toBeLessThanOrEqual(4)
      for (const [key, value] of Object.entries(previewValues[module] ?? {})) {
        expect(values[Number(key)]).toEqual(value)
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(100)
      }
    }
    expect(initial(scene)).toEqual(defaults)
  }
  const webgl = demos.filter(demo => runtime(demo) === 'WebGL 2').map(demo => demo.id)
  const dedicated = webgl.filter(id => !linked.has(id))
  expect(dedicated).toHaveLength(38)
  for (const id of dedicated) {
    const demo = demos.find(entry => entry.id === id)!
    expect(hasRendererChoice(recipe(demo)), id).toBe(false)
    expect(demo.load, id).toBeTypeOf('function')
  }
  expect(linked.has('webgl/crt-raster')).toBe(true)
  expect(linked.size).toEqual(277)
  for (const key of Object.keys(previewValues)) expect(controls.has(key), key).toBe(true)
})
