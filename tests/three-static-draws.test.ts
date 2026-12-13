import {
  BufferGeometry, DataTexture, DoubleSide, Mesh, MeshBasicNodeMaterial, NodeFrame, PerspectiveCamera, SkinnedMesh,
} from 'three/webgpu'
import type { WebGPURenderer } from 'three/webgpu'
import { texture } from 'three/tsl'
import { expect, test, vi } from 'vitest'
import { StaticDraws, type Draw, type Submission } from '../src/three/static-draws.js'

function fixture(inPlace = false, submission?: Submission) {
  const material = new MeshBasicNodeMaterial({ alphaTest: .5 })
  const atlas = texture(new DataTexture())
  material.colorNode = atlas
  const backend = { isWebGPUBackend: true, draw: vi.fn() }
  const draws = new StaticDraws(backend, () => inPlace, submission)
  draws.prepare(material)
  const frame = new NodeFrame()
  const compile = (object: Mesh = new Mesh()) => material.setupObserver({
    material, object, context: {},
  } as unknown as Parameters<typeof material.setupObserver>[0])
  const observer = compile()
  const state = { context: {}, pipeline: {}, lightsNode: {}, clippingContext: {}, camera: new PerspectiveCamera() }
  const draw = () => ({
    ...state, material, object: new Mesh(), geometry: new BufferGeometry(),
    getBindingGroup: () => ({ bindings: [{ isSampledTexture: true, textureNode: atlas }] }),
  } as unknown as Draw)
  const first = draw(), next = draw()
  const pass = (...draws: Draw[]) => {
    frame.renderId++
    return draws.map(item => observer.needsRefresh(item, frame))
  }
  expect(pass(first, next)).toEqual([true, true])
  const info = { get calls() { return frame.renderId } } as WebGPURenderer['info']
  const submit = () => draws.submit(info, next.object, next.geometry, material, first.camera, first.lightsNode, first.clippingContext)
  return { draws, material, atlas, first, next, pass, frame, compile, submit, backend, info, observer }
}

test('each camera and shader refreshes shared uniforms once, even if object order changes', () => {
  const { first, next, pass, frame, compile } = fixture()
  expect(pass(first, next)).toEqual([true, false])
  expect(pass(next, first)).toEqual([true, false])
  const other = compile()
  expect(other.needsRefresh(first, frame)).toBe(true)
  expect(other.needsRefresh(next, frame)).toBe(true)
})

test('switching graphs within a pass keeps other prepared pages ready until the next pass', () => {
  const { first, next, pass, frame, compile, submit } = fixture()
  pass(next)
  const other = compile()
  expect(other.needsRefresh(first, frame)).toBe(true)
  expect(submit()).toBe(true)
  pass()
  expect(other.needsRefresh(first, frame)).toBe(true)
  expect(submit()).toBe(false)
})

test('texture replacements and new uploads reach objects that missed the changing pass', () => {
  const { first, next, pass, atlas } = fixture()
  atlas.value = new DataTexture()
  pass(first)
  expect(pass(first, next)).toEqual([true, true])
  expect(pass(first, next)).toEqual([true, false])
  atlas.value.needsUpdate = true
  expect(pass(first, next)).toEqual([true, true])
})

test('movement, replaced geometry and material changes invalidate object uniforms', () => {
  const { first, next, pass, material } = fixture()
  next.object.matrixWorld.makeTranslation(200, 0, -90)
  expect(pass(first, next)).toEqual([true, true])
  expect(pass(first, next)).toEqual([true, false])
  next.geometry = new BufferGeometry()
  expect(pass(first, next)).toEqual([true, true])
  material.opacity = .72
  expect(pass(first, next)).toEqual([true, true])
  material.alphaTest = .4
  expect(pass(first, next)).toEqual([true, true])
  material.needsUpdate = true
  expect(pass(first, next)).toEqual([true, true])
})

test('animated and unrelated materials always retain a full refresh', () => {
  const { first, next, pass, frame, compile } = fixture()
  const skinned = compile(new SkinnedMesh())
  expect(skinned.needsRefresh(next, frame)).toBe(true)
  expect(skinned.needsRefresh(next, frame)).toBe(true)
  next.material = new MeshBasicNodeMaterial()
  expect(pass(first, next)).toEqual([true, true])
})

test('the first object prepares each pass before the backend can draw the remaining objects in order', () => {
  const { first, next, pass, submit, backend, info } = fixture()
  pass()
  expect(submit()).toBe(false)
  first.camera = new PerspectiveCamera()
  pass(first)
  expect(submit()).toBe(true)
  expect(next.camera).toBe(first.camera)
  expect(backend.draw).toHaveBeenCalledExactlyOnceWith(next, info)
  next.object.matrixWorld.makeTranslation(2, 0, 1)
  expect(submit()).toBe(false)
  pass(first, next)
  next.geometry = new BufferGeometry()
  expect(submit()).toBe(false)
})

test.each(['pipeline', 'context', 'lightsNode', 'clippingContext'] as const)('changing %s falls back to Three', key => {
  const { first, submit, pass, backend } = fixture()
  pass(first)
  Object.assign(first, { [key]: {} })
  expect(submit()).toBe(false)
  expect(backend.draw).not.toHaveBeenCalled()
})

test('only an existing in-place texture upload leaves other objects ready', () => {
  const { atlas, first, next, submit, pass } = fixture(true)
  atlas.value.needsUpdate = true
  pass(first)
  expect(submit()).toBe(false)
  pass(first, next)
  atlas.value.needsUpdate = true
  pass(first)
  expect(submit()).toBe(true)
  atlas.value = new DataTexture()
  pass(first)
  expect(submit()).toBe(false)
})

test('previously hidden objects check the latest material and shadow settings before drawing', () => {
  const { first, next, submit, material, pass } = fixture()
  material.needsUpdate = true
  pass(first)
  pass(first)
  expect(submit()).toBe(false)
  pass(first, next)
  next.object.receiveShadow = true
  expect(submit()).toBe(false)
})

test('double-sided glass still renders both faces while single-pass transparency can reuse its draw', () => {
  const { first, material, pass, submit } = fixture()
  material.side = DoubleSide
  material.transparent = true
  pass(first)
  expect(submit()).toBe(false)
  material.forceSinglePass = true
  pass(first)
  expect(submit()).toBe(true)
})

test('an unsupported backend leaves materials untouched and never installs a custom submission', () => {
  const material = new MeshBasicNodeMaterial()
  const setup = material.setupObserver
  const factory = vi.fn()
  for (const backend of [{}, { draw: vi.fn() }, { isWebGPUBackend: true }]) {
    const draws = new StaticDraws(backend, undefined, factory)
    draws.prepare(material)
    expect(material.setupObserver).toBe(setup)
    draws.dispose()
  }
  expect(factory).not.toHaveBeenCalled()
})

test('a custom submission receives only compatible draws in the active camera pass', () => {
  const direct = vi.fn()
  const factory = vi.fn(() => direct)
  const { first, next, draws, pass, material, info, backend, submit } = fixture(false, factory)
  expect(factory).toHaveBeenCalledExactlyOnceWith(backend)
  pass(first)
  expect(draws.submit(info, next.object, next.geometry, material, new PerspectiveCamera(),
    first.lightsNode, first.clippingContext)).toBe(false)
  expect(submit()).toBe(true)
  expect(direct).toHaveBeenCalledExactlyOnceWith(next, info)
  expect(backend.draw).not.toHaveBeenCalled()
})

test('preparing twice preserves the graph and disposal restores existing and future observers', () => {
  const { material, draws, first, next, pass, submit } = fixture()
  const prepared = material.setupObserver
  draws.prepare(material)
  expect(material.setupObserver).toBe(prepared)
  pass(first)
  expect(submit()).toBe(true)
  draws.dispose()
  draws.dispose()
  expect(material.setupObserver).toBe(MeshBasicNodeMaterial.prototype.setupObserver)
  expect(submit()).toBe(false)
  expect(pass(first, next)).toEqual([true, true])
})

test('disposing a material releases its cached draw and cleanup respects a later hook', () => {
  const { material, draws, first, pass, submit } = fixture()
  pass(first)
  expect(submit()).toBe(true)
  material.dispose()
  expect(submit()).toBe(false)
  expect(material.setupObserver).toBe(MeshBasicNodeMaterial.prototype.setupObserver)
  draws.prepare(material)
  const later = material.setupObserver = vi.fn()
  draws.dispose()
  expect(material.setupObserver).toBe(later)
})
