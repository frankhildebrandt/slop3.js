import { expect, test, vi } from 'vitest'
import { BoxGeometry, DirectionalLight, Mesh, MeshBasicMaterial, RenderTarget, Scene, Texture, WebGLCoordinateSystem, WebGPUCoordinateSystem } from 'three/webgpu'
import type { WebGPURenderer } from 'three/webgpu'
import { DirectionalShadows } from '../src/three/directional-shadows.js'

function setup() {
  const light = new DirectionalLight()
  light.castShadow = true
  light.position.set(5, 4, 3)
  light.shadow.mapSize.set(256, 128)
  const scene = new Scene()
  scene.add(light, light.target)
  const shadows = new DirectionalShadows(light)
  const original = new RenderTarget()
  let target: RenderTarget | null = original
  let face = 3, level = 2
  let draw: ReturnType<WebGPURenderer['getRenderObjectFunction']> = null
  const renderer = {
    getRenderTarget: () => target,
    getActiveCubeFace: () => face,
    getActiveMipmapLevel: () => level,
    setRenderTarget: (value: RenderTarget | null, side = 0, mip = 0) => { target = value; face = side; level = mip },
    getRenderObjectFunction: () => draw,
    setRenderObjectFunction: (fn: typeof draw) => { draw = fn },
    renderObject: vi.fn(),
    render: vi.fn(() => target),
  }
  return { light, scene, shadows, renderer, original }
}

test('keeps a WebGPU depth map and its projection in sync without taking over the light’s WebGL camera', () => {
  const { light, scene, shadows, renderer, original } = setup()
  expect(shadows.render(renderer, scene, false)).toBe(true)
  expect(shadows.depth.image).toMatchObject({ width: 256, height: 128 })
  expect(shadows.camera.position.toArray()).toEqual([5, 4, 3])
  expect(shadows.camera.coordinateSystem).toBe(WebGPUCoordinateSystem)
  expect(light.shadow.camera.coordinateSystem).toBe(WebGLCoordinateSystem)
  expect(light.shadow.map).toBeNull()
  expect(renderer.getRenderTarget()).toBe(original)
  expect([renderer.getActiveCubeFace(), renderer.getActiveMipmapLevel()]).toEqual([3, 2])
  const saved = shadows.matrix.clone()
  light.position.set(-3, 5, 1)
  expect(shadows.render(renderer, scene, false)).toBe(false)
  expect(shadows.matrix).toEqual(saved)
  light.shadow.mapSize.set(512, 512)
  expect(shadows.render(renderer, scene, false)).toBe(true)
  expect(shadows.matrix).not.toEqual(saved)
  light.castShadow = false
  expect(shadows.render(renderer, scene)).toBe(false)
  expect(shadows.map).toBeNull()
  light.castShadow = true
  expect(shadows.render(renderer, scene, false)).toBe(true)
  shadows.dispose()
})

test('selects only shadow casters, substitutes the alpha mask and restores the normal draw callback', () => {
  const { renderer, scene, shadows } = setup()
  const source = new MeshBasicMaterial({ alphaTest: .3, map: new Texture() })
  const object = new Mesh(new BoxGeometry(), source)
  const caster = shadows.caster(source)
  expect(caster.map).toBe(source.map)
  expect(caster.alphaTest).toBe(.3)
  expect(caster.colorWrite).toBe(false)
  renderer.render.mockImplementation(() => {
    const draw = renderer.getRenderObjectFunction()!
    const submit = () => draw(object, scene, shadows.camera, object.geometry, source, null, null!, null!)
    submit()
    object.castShadow = true
    submit()
    return renderer.getRenderTarget()
  })
  shadows.render(renderer, scene)
  expect(renderer.renderObject.mock.calls.map(args => args[4])).toEqual([caster])
  expect(renderer.getRenderObjectFunction()).toBeNull()
  shadows.dispose()
})

test('keeps a custom geometry path and retries a failed first pass even when the next draw requests reuse', () => {
  const { renderer, scene, shadows, original } = setup()
  const custom = vi.fn()
  renderer.setRenderObjectFunction(custom)
  renderer.render.mockImplementationOnce(() => {
    expect(renderer.getRenderObjectFunction()).toBe(custom)
    throw new Error('interrupted')
  })
  expect(() => shadows.render(renderer, scene)).toThrow('interrupted')
  expect(renderer.getRenderTarget()).toBe(original)
  expect(renderer.getRenderObjectFunction()).toBe(custom)
  expect(shadows.render(renderer, scene, false)).toBe(true)
  shadows.dispose()
})

test('releases an individual cutout with its source and leaves borrowed textures alive', () => {
  const { shadows } = setup()
  const map = new Texture()
  const source = new MeshBasicMaterial({ alphaTest: .5, map })
  const caster = shadows.caster(source)
  const released = vi.fn(), textureReleased = vi.fn()
  caster.addEventListener('dispose', released)
  map.addEventListener('dispose', textureReleased)
  source.dispose()
  expect(released).toHaveBeenCalledOnce()
  expect(shadows.caster(source)).not.toBe(caster)
  shadows.dispose()
  source.dispose()
  expect(released).toHaveBeenCalledOnce()
  expect(textureReleased).not.toHaveBeenCalled()
})

test('prepare the projection using the renderer depth convention before drawing a WebGL shadow', () => {
  const { scene, shadows, renderer } = setup()
  const webgl = { ...renderer, coordinateSystem: WebGLCoordinateSystem }
  expect(shadows.render(webgl, scene)).toBe(true)
  expect(shadows.camera.coordinateSystem).toBe(WebGLCoordinateSystem)
  shadows.dispose()
})
