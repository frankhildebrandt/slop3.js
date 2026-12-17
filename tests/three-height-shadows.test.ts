import { expect, test } from 'vitest'
import { TerrainRayShadows } from '../src/three/height-shadows.js'

import { DataTexture, MeshLambertMaterial, ShaderLib, Vector2, Vector3, type WebGLRenderer } from 'three'

test('gate sun rays by height data, direction and an optional voxel daylight channel', () => {
  const shadow = new TerrainRayShadows({
    lodElevation: { value: new DataTexture() }, rayMapOrigin: { value: new Vector2() },
    rayMapSize: { value: new Vector2(32, 32) }, rayMapSamples: { value: new Vector2(8, 8) }, rayMapSpacing: { value: 4 },
  }, -64, 'day')
  const surface = new MeshLambertMaterial()
  shadow.apply(surface, 'voxel')
  shadow.configure(true)
  shadow.update(new Vector3(0, 1, 0), .8)
  expect(shadow.strength).toBe(.8)
  const shader = { ...ShaderLib.lambert, uniforms: { ...ShaderLib.lambert.uniforms } }
  surface.onBeforeCompile(shader as Parameters<typeof surface.onBeforeCompile>[0], {} as WebGLRenderer)
  expect(shader.fragmentShader).toContain('day > 0.35')
  expect(shader.fragmentShader).toContain('-64.0, rayPeak')
  shadow.update(new Vector3(0, -1, 0), .8)
  expect(shadow.active).toBe(false)
  surface.dispose()
})
