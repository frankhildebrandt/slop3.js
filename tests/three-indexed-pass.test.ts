import { BufferGeometry, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, Uint32BufferAttribute } from 'three'
import { afterEach, expect, test, vi } from 'vitest'
import type { WebGPURenderer } from 'three/webgpu'
import { IndexedPass, PulledGeometry, StaticGeometry, type VertexLayout } from '../src/three/batches.js'

function triangle() {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Uint32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3))
  geometry.setIndex([0, 1, 2])
  return new Mesh(geometry)
}

function fixture(capacity = 12, views: number | 'pull' = 1) {
  vi.stubGlobal('GPUBufferUsage', { COPY_SRC: 4, COPY_DST: 8 })
  const events: string[] = []
  const target = {}
  const backend = {
    finishRender: () => events.push('render'),
    get: () => ({ buffer: target }),
    updateAttribute: vi.fn((data: { clearUpdateRanges?(): void }) => data.clearUpdateRanges?.()), destroyAttribute: vi.fn(),
  }
  const renderer = { backend } as unknown as WebGPURenderer
  const encoder = { finish: () => ({}), copyBufferToBuffer: vi.fn() }
  const device = {
    createBuffer: () => ({ destroy() {} }),
    createCommandEncoder: () => encoder,
    queue: { submit: () => events.push('copy'), writeBuffer() {} },
  } as unknown as GPUDevice
  const storage = new StaticGeometry(device, { position: 3 }, capacity, capacity, 16, views)
  const draws: BufferGeometry[] = []
  const batch = new IndexedPass(renderer, device, storage, mesh => {
    draws.push(mesh.geometry)
    const { start, count } = mesh.geometry.drawRange
    events.push(`draw ${start}+${count}`)
  })
  const scene = new Scene(), camera = new PerspectiveCamera(), material = new MeshBasicMaterial()
  const lights = {} as Parameters<IndexedPass['append']>[5]
  const clipping = {} as Parameters<IndexedPass['append']>[6]
  const add = (mesh: Mesh, selected = material, view = camera) =>
    batch.append(mesh.geometry, mesh, scene, view, selected, lights, clipping)
  return { add, backend, batch, events, draws, copies: encoder.copyBufferToBuffer.mock.calls }
}

afterEach(() => vi.unstubAllGlobals())

test('the cache needs a positive whole number of views', () => {
  for (const views of [0, -1, 1.5, NaN]) expect(() => fixture(6, views)).toThrow(RangeError)
})

test('vertex pulling changes only the visible ranges between passes, without any GPU copies or extra submits', () => {
  const { add, backend, batch, events, draws, copies } = fixture(12, 'pull')
  const a = triangle(), b = triangle(), c = triangle()
  add(a)
  add(b)
  batch.flush()
  add(c)
  backend.finishRender()
  const page = draws[0] as PulledGeometry
  expect(page).toBeInstanceOf(PulledGeometry)
  expect(page.index).toBeNull()
  expect(Array.from(page.indices.array.slice(0, 9))).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
  expect(backend.updateAttribute).toHaveBeenCalledWith(page.indices)
  backend.updateAttribute.mockClear()
  add(c)
  add(a)
  backend.finishRender()
  expect(backend.updateAttribute).toHaveBeenCalledExactlyOnceWith(page.table)
  expect(Array.from(page.table.array.slice(0, 5))).toEqual([1, 3, 6, 6, (-3) >>> 0])
  expect(events).toEqual(['draw 0+6', 'draw 6+3', 'render', 'draw 0+6', 'render'])
  expect(copies).toHaveLength(0)
})

test('pulled pages replace recycled indices and destroy each storage buffer on unload', () => {
  const { add, backend, batch, draws } = fixture(6, 'pull')
  const a = triangle(), b = triangle(), c = triangle()
  add(a)
  add(b)
  add(c)
  backend.finishRender()
  const [first, second] = draws as PulledGeometry[]
  expect(first.table).not.toBe(second.table)
  expect(Object.keys(first.attributes)).not.toEqual(Object.keys(second.attributes))
  a.geometry.dispose()
  const next = triangle()
  next.geometry.setIndex([2, 1, 0])
  add(next)
  backend.finishRender()
  expect(Array.from(first.indices.array)).toEqual([2, 1, 0, 3, 4, 5])
  c.geometry.dispose()
  expect(second.ranges.data.length).toBe(0)
  for (const attribute of [second.indices, second.vertices, second.table]) {
    expect(backend.destroyAttribute).toHaveBeenCalledWith(attribute)
    expect(attribute.array.length).toBe(0)
  }
  batch.dispose()
  expect(backend.destroyAttribute).toHaveBeenCalledTimes(7)
})

test('vertex pulling rejects unsupported layouts and leaves wireframes to Three', () => {
  const invalid: VertexLayout[] = [{ position: 2 }, { position: 3, batchSlot: 1 }, { position: 3, uv: 5 }]
  for (const layout of invalid) {
    expect(() => new StaticGeometry({} as GPUDevice, layout, 6, 6, 1, 'pull')).toThrow(RangeError)
  }
  const { add } = fixture(6, 'pull')
  expect(add(triangle(), new MeshBasicMaterial({ wireframe: true }))).toBe(false)
})

test('GPU copies keep draw order, use byte offsets and precede submission of the render pass', () => {
  const { add, backend, batch, events, copies } = fixture()
  const a = triangle(), b = triangle(), c = triangle()
  add(a)
  add(b)
  batch.flush()
  events.push('actor')
  add(c)
  backend.finishRender()
  expect(events).toEqual(['draw 0+6', 'actor', 'draw 6+3', 'copy', 'render'])
  expect(copies.map(([, from, , to, bytes]) => [from, to, bytes])).toEqual([[0, 0, 24], [24, 24, 12]])
  add(c)
  add(a)
  backend.finishRender()
  expect(copies.slice(2).map(([, from, , to]) => [from, to])).toEqual([[0, 36]])
  expect(events.slice(-3)).toEqual(['draw 6+6', 'copy', 'render'])
})

test('alternating cameras retain independent runs, with no extra submission on a cache hit', () => {
  const { add, backend, events, copies } = fixture(6, 2)
  const a = triangle(), b = triangle(), mirror = new PerspectiveCamera()
  for (let i = 0; i < 2; i++) {
    add(a)
    add(b)
    backend.finishRender()
    add(b, undefined, mirror)
    backend.finishRender()
  }
  expect(copies.map(([, , , to, bytes]) => [to, bytes])).toEqual([[0, 24], [24, 12]])
  expect(events).toEqual(['draw 0+6', 'copy', 'render', 'draw 6+3', 'copy', 'render',
    'draw 0+6', 'render', 'draw 6+3', 'render'])
})

test('sharing a view rechecks the last contents and still uploads dirty transforms on a hit', () => {
  const { add, backend, batch, copies } = fixture(6)
  const a = triangle(), b = triangle()
  add(a)
  backend.finishRender()
  add(b, undefined, new PerspectiveCamera())
  backend.finishRender()
  add(a)
  backend.finishRender()
  backend.updateAttribute.mockClear()
  batch.storage.transforms.addUpdateRange(0, 16)
  add(a)
  backend.finishRender()
  expect(copies.map(([, from, , to]) => [from, to])).toEqual([[0, 0], [12, 0], [0, 0]])
  expect(backend.updateAttribute).toHaveBeenCalledWith(batch.storage.transforms)
})

test('a replacement allocated at the same offset is copied even when its neighbours are unchanged', () => {
  const { add, backend, copies } = fixture(9)
  const a = triangle(), b = triangle(), c = triangle()
  add(a)
  add(b)
  add(c)
  backend.finishRender()
  b.geometry.dispose()
  add(a)
  add(triangle())
  add(c)
  backend.finishRender()
  expect(copies.map(([, from, , to, bytes]) => [from, to, bytes])).toEqual([[0, 0, 36], [12, 12, 12]])
})

test('page and material boundaries split runs and each page owns its own output range', () => {
  const { add, backend, events, copies } = fixture(6)
  add(triangle())
  add(triangle(), new MeshBasicMaterial())
  add(triangle())
  backend.finishRender()
  expect(events).toEqual(['draw 0+3', 'draw 3+3', 'draw 0+3', 'copy', 'render'])
  expect(copies[0][0]).not.toBe(copies[2][0])
})

test('the output never overflows, empty passes do not submit copies and disposal restores the backend', () => {
  const { add, backend, batch, events } = fixture(3)
  const mesh = triangle()
  backend.finishRender()
  expect(add(mesh)).toBe(true)
  expect(add(mesh)).toBe(false)
  backend.finishRender()
  batch.dispose()
  backend.finishRender()
  expect(events).toEqual(['render', 'draw 0+3', 'copy', 'render', 'render'])
  expect(backend.destroyAttribute).toHaveBeenCalledOnce()
})
