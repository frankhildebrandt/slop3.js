import { expect, test } from 'vitest'
import { demos, runtime } from '../demo/catalog.js'
import { initial, modulePath, previewValues, scenes } from '../demo/gpu/effects/scenes.js'

test('all scene controls point to public examples and every preview override has a matching control', () => {
  const linked = new Set<string>()
  const controls = new Set<string>()
  const all = Object.values(scenes)
  expect(all.filter(scene => scene.api === 'webgl2')).toHaveLength(14)
  expect(all.filter(scene => scene.api !== 'webgl2')).toHaveLength(19)
  for (const scene of all) {
    const defaults = initial(scene)
    for (const { module } of scene.dials) {
      if (!module) continue
      const path = modulePath(module)
      const demo = demos.find(item => item.id === path)
      expect(demo, path).toBeDefined()
      if (scene.api === 'webgl2') {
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
  expect(webgl.filter(id => !linked.has(id))).toEqual(['webgl/batches', 'voxel/webgl-sections', 'webgl/multisample', 'webgl/program'])
  expect(linked.size).toEqual(120)
  for (const key of Object.keys(previewValues)) expect(controls.has(key), key).toBe(true)
})
