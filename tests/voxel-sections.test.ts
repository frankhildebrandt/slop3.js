import { afterEach, expect, test, vi } from 'vitest'
import { VoxelSections, type VoxelSection } from '../src/voxel/sections.js'
import { cubeFaces, SurfaceBuffer } from '../src/voxel/surfaces.js'

const projection = [.125, 0, 0, 0, 0, .125, 0, 0, 0, 0, .125, 0, 0, 0, 0, 1]
const view = (x: number) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, 0, 0, 1]

function box(x: number, y = 0) {
  const buffer = new SurfaceBuffer(cubeFaces)
  buffer.cuboid(0, 0, 0, [[0, 0, 0], [1, 1, 1]], () => 0)
  return { x, y, z: 4, surface: buffer.pack()! }
}

function fixture() {
  vi.stubGlobal('GPUBufferUsage', { COPY_DST: 8, STORAGE: 128 })
  vi.stubGlobal('GPUShaderStage', { VERTEX: 1 })
  const writes: string[] = [], releases: string[] = []
  const layout = {}
  const device = {
    limits: { maxBindGroups: 4, maxStorageBufferBindingSize: 1 << 27, maxBufferSize: 1 << 28 },
    createBuffer: vi.fn(({ label }: GPUBufferDescriptor) => ({ label, destroy: () => releases.push(label!) })),
    createBindGroupLayout: () => layout, createBindGroup: () => ({}),
    queue: { writeBuffer: (buffer: GPUBuffer) => writes.push(buffer.label) },
  }
  const sections = new VoxelSections(device as unknown as GPUDevice, {
    sectionSize: 4, group: 1, verticesPerPage: 48, indicesPerPage: 72, meshesPerPage: 2,
  })
  const bind = vi.fn()
  const encoder = { setBindGroup: vi.fn(), draw: vi.fn() }
  const draw = (items: VoxelSection[], x = 0, include?: (section: VoxelSection) => boolean) =>
    sections.draw(encoder as unknown as GPURenderPassEncoder, items, { projection, view: view(x), include, bind })
  return { draw, device, sections, layout, encoder, bind, writes, releases }
}

afterEach(() => vi.unstubAllGlobals())

test('cull translated bounds before allocating, then bind once and batch visible sections by page', () => {
  const { sections, draw, device, writes, bind, encoder, layout } = fixture()
  expect(sections.layout).toBe(layout)
  expect(sections.wgsl).toContain('struct Vertex')
  expect(sections.wgsl).toContain('@group(1)')
  expect(sections.wgsl).toContain('fn pullVertex')
  const a = box(12), b = box(8), c = box(4, -4)
  expect(draw([a, c], 4 - 1e-8, s => s.y >= 0)).toBeUndefined()
  expect(device.createBuffer).not.toHaveBeenCalled()
  expect(bind).not.toHaveBeenCalled()
  expect(draw([a, b, c], 4)).toEqual({ calls: 2, triangles: 36 })
  expect(bind).toHaveBeenCalledOnce()
  expect(bind).toHaveBeenCalledBefore(encoder.draw)
  expect(encoder.draw.mock.calls).toEqual([[72], [36]])
  expect(writes.filter(name => name === 'Mesh vertices')).toHaveLength(3)
  expect(writes.filter(name => name === 'Mesh indices')).toHaveLength(3)
  writes.length = 0
  expect(draw([b, a], 4)).toEqual({ calls: 1, triangles: 24 })
  expect(writes).toEqual(['Mesh ranges'])
})

test('removal reclaims the last allocation once and the same section can be uploaded again', () => {
  const { sections, draw, releases, writes } = fixture()
  const a = box(0), b = box(4)
  draw([a, b])
  sections.remove(a)
  sections.remove(a)
  expect(releases).toEqual([])
  expect(draw([b], 32)).toBeUndefined()
  writes.length = 0
  expect(draw([b])).toEqual({ calls: 1, triangles: 12 })
  expect(writes).toEqual(['Mesh ranges'])
  sections.remove(b)
  const buffers = ['Mesh vertices', 'Mesh indices', 'Mesh ranges']
  expect(releases).toEqual(buffers)
  writes.length = 0
  draw([a])
  expect(writes).toEqual(buffers)
  sections.dispose()
  sections.dispose()
  expect(releases).toEqual([...buffers, ...buffers])
})

test('an invalid mesh cannot leak a page or poison a later draw', () => {
  const { sections, draw, releases } = fixture()
  const broken = box(0)
  broken.surface.indices[0] = 9999
  expect(() => draw([broken])).toThrow(RangeError)
  expect(releases).toHaveLength(3)
  expect(draw([box(4)])).toEqual({ calls: 1, triangles: 12 })
  sections.dispose()
  expect(releases).toHaveLength(6)
})

test('shrinking and empty selections leave no stale sections in a later pass', () => {
  const { draw, encoder, bind, writes } = fixture()
  const all = [box(-4), box(0), box(4)]
  expect(draw(all)?.triangles).toBe(36)
  writes.length = 0
  expect(draw(all, 0, s => s.x === 0)?.triangles).toBe(12)
  expect(draw([])).toBeUndefined()
  expect(draw(all, 0, s => s.x !== 4)?.triangles).toBe(24)
  expect(encoder.draw.mock.calls).toEqual([[72], [36], [36], [72]])
  expect(writes).toEqual(['Mesh ranges', 'Mesh ranges'])
  expect(bind).toHaveBeenCalledTimes(3)
})
