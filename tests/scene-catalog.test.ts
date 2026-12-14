import { expect, test } from 'vitest'
import { demos, runtime } from '../demo/catalog.js'
import { initial, modulePath, previewValues, scenes } from '../demo/gpu/effects/scenes.js'

test('all scene controls point to public examples and every preview override has a matching control', () => {
  const linked = new Set<string>()
  const controls = new Set<string>()
  for (const scene of Object.values(scenes)) {
    const defaults = initial(scene)
    for (const { module } of scene.dials) {
      if (!module) continue
      const path = modulePath(module)
      const demo = demos.find(item => item.id === path)
      expect(demo, path).toBeDefined()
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
  expect(linked.size).toEqual(70)
  for (const key of Object.keys(previewValues)) expect(controls.has(key), key).toBe(true)
})
