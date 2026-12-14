import { expect, test, vi } from 'vitest'
import {
  BackSide, HalfFloatType, Mesh, MeshBasicNodeMaterial, Object3D, PerspectiveCamera, RenderTarget, SphereGeometry,
  UnsignedByteType, WebGPUCoordinateSystem,
} from 'three/webgpu'
import type { WebGPURenderer } from 'three/webgpu'
import { SkyProbe } from '../src/three/sky-probe.js'

function setup() {
  const geometry = new SphereGeometry(10)
  const material = new MeshBasicNodeMaterial({ side: BackSide })
  const camera = new PerspectiveCamera()
  const rig = new Object3D()
  rig.position.set(-2, 3, 4)
  camera.position.set(1, 2, 3)
  rig.add(camera)
  const previous = new RenderTarget()
  let target: RenderTarget | null = previous
  let face = 2, mip = 3
  const draw = vi.fn((scene: Object3D) => {
    const mesh = scene.children[0] as Mesh
    return { face, center: mesh.position.toArray(), material: mesh.material, mipmaps: target?.texture.generateMipmaps }
  })
  const renderer = {
    xr: { enabled: true }, coordinateSystem: WebGPUCoordinateSystem,
    getRenderTarget: () => target, getActiveCubeFace: () => face, getActiveMipmapLevel: () => mip,
    setRenderTarget(t: RenderTarget | null, side = 0, level = 0) { target = t; face = side; mip = level },
    render: draw,
  } as unknown as WebGPURenderer
  const probe = new SkyProbe(geometry, { size: 64, interval: .5 })
  return { probe, renderer, draw, previous, camera, geometry, material }
}

test('captures all six HDR faces at the world eye once per interval, including after the clock runs backwards', () => {
  const { probe, renderer, draw, previous, camera, material } = setup()
  const update = (seconds: number) => probe.update(renderer, material, camera, seconds)
  expect(probe.texture).toBeUndefined()
  expect(update(2)).toBe(true)
  expect(draw.mock.results.map(r => r.value.face)).toEqual([0, 1, 2, 3, 4, 5])
  expect(draw.mock.results[0].value.center).toEqual([-1, 5, 7])
  expect(draw.mock.results[5].value.mipmaps).toBe(true)
  expect(probe.texture?.type).toBe(HalfFloatType)
  expect(probe.texture).toHaveProperty('image.0.width', 64)
  expect(renderer.getRenderTarget()).toBe(previous)
  expect(update(2.49)).toBe(false)
  expect(update(2.5)).toBe(true)
  expect(update(1)).toBe(true)
  probe.dispose()
})

test('hides stale captures while disabled and refreshes immediately when the sky material changes', () => {
  const { probe, renderer, draw, camera, material, geometry } = setup()
  const replaced = new MeshBasicNodeMaterial()
  const update = (sky: MeshBasicNodeMaterial) => probe.update(renderer, sky, camera, 4)
  expect(update(material)).toBe(true)
  const cube = probe.texture
  probe.enabled = false
  expect(probe.texture).toBeUndefined()
  expect(update(material)).toBe(false)
  probe.enabled = true
  expect(update(material)).toBe(true)
  expect(update(replaced)).toBe(true)
  expect(draw.mock.results.at(-1)?.value.material).toBe(replaced)
  expect(probe.texture).toBe(cube)
  const released = vi.fn()
  geometry.addEventListener('dispose', released)
  replaced.addEventListener('dispose', released)
  probe.dispose()
  expect(probe.texture).toBeUndefined()
  expect(released).not.toHaveBeenCalled()
})

test('restores the render target, face, mip and XR after a failed capture and retries the incomplete cube', () => {
  const { probe, renderer, draw, camera, material, previous } = setup()
  const update = () => probe.update(renderer, material, camera, 2)
  draw.mockImplementationOnce(() => { throw new Error('face failed') })
  expect(update).toThrow('face failed')
  expect(renderer.getRenderTarget()).toBe(previous)
  expect([renderer.getActiveCubeFace(), renderer.getActiveMipmapLevel(), renderer.xr.enabled]).toEqual([2, 3, true])
  expect(probe.texture).toBeUndefined()
  expect(update()).toBe(true)
  expect(probe.texture?.generateMipmaps).toBe(true)
  probe.dispose()
})

test('rejects invalid capture settings before allocating a cube', () => {
  const geometry = new SphereGeometry()
  for (const options of [{ interval: -.1 }, { interval: NaN }, { size: 0 }, { size: 1.5 }, { near: 0 }, { near: 4, far: 4 }]) {
    expect(() => new SkyProbe(geometry, options)).toThrow(RangeError)
  }
})

test('capture a normalized cube on WebGL 2 without floating-point color attachments', () => {
  const { renderer, geometry, material, camera, probe } = setup()
  const ldr = new SkyProbe(geometry, { hdr: false })
  ldr.update(renderer, material, camera, 1)
  expect(ldr.texture?.type).toBe(UnsignedByteType)
  ldr.dispose()
  probe.dispose()
})
