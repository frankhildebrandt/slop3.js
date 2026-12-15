import { expect, test } from 'vitest'
import { BufferGeometry } from 'three'
import { GeometryViews } from '../src/three/geometry-views.js'
import { cubeFaces, SurfaceBuffer } from '../src/voxel/surfaces.js'
import { TerrainGeometry, terrainLayout } from '../src/three/terrain-geometry.js'

const buffer = new SurfaceBuffer(cubeFaces)
buffer.face([0,0,0], cubeFaces[4].vertices, [0,1,0], 0)
const surface = buffer.pack()!

test('shares the atlas geometry and adds normalized skylight to GPU views', () => {
  const sky = new Uint8Array([64,128,192,255])
  const source = new TerrainGeometry({ ...surface, skylight: sky })
  expect(source.getAttribute('skylight').array).toBe(sky)
  const cache = new GeometryViews(terrainLayout)
  const view = cache.get(source)
  expect(view.getAttribute('uv').array).toBe(surface.uv)
  expect(view.getAttribute('skylight').getX(1)).toBeCloseTo(128/255)
  expect(terrainLayout(new BufferGeometry())).toBeUndefined()
  expect(source.clone()).toBeInstanceOf(TerrainGeometry)
  source.dispose()
  cache.dispose()
})

test('keeps depth and flow by reference and omits atlas channels on water', () => {
  const depth = new Float32Array(4).fill(2), flow = new Float32Array(12), swell = new Uint8Array([0,1,128,255])
  const source = new TerrainGeometry({ ...surface, depth, flow, swell })
  const cache = new GeometryViews(terrainLayout)
  const view = cache.get(source)
  expect(view.getAttribute('waterDepth').array).toBe(depth)
  expect(view.getAttribute('waterFlow').array).toBe(flow)
  expect(view.getAttribute('waterSwell').getX(2)).toBeCloseTo(128/255)
  expect(view.hasAttribute('color')).toBe(false)
  expect(view.hasAttribute('uv')).toBe(false)
  expect(source.hasAttribute('uv')).toBe(true)
  source.dispose()
  cache.dispose()
})

test('rejects incomplete surface channels before uploading', () => {
  expect(() => new TerrainGeometry({ ...surface, skylight: new Uint8Array(1) })).toThrow(RangeError)
})
