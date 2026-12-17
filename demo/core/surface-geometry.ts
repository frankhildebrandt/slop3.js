import { SurfaceGeometry } from 'slop3.js/three/surface-geometry'
import { cubeFaces, SurfaceBuffer } from 'slop3.js/voxel/surfaces'
import type { DemoContext } from '../context.js'
import { studio } from '../studio.js'
import { drawing, path, type Point } from '../drawing.js'

function pyramid(tiers: number, height: number, stats: DemoContext['stats']) {
  const buffer = new SurfaceBuffer(cubeFaces)
  for (let i = 0; i < tiers; i++) {
    const r = 5 * (1 - i / tiers)
    buffer.cuboid(0, i * height, 0, [[-r, 0, -r], [r, height, r]], () => 0)
  }
  const mesh = buffer.pack()!
  const geometry = new SurfaceGeometry(mesh)
  const { position, normal, color, uv } = geometry.attributes
  const index = geometry.index!
  const shared = [position.array === mesh.positions, normal.array === mesh.normals, color.array === mesh.colors,
    uv.array === mesh.uv, index.array === mesh.indices]
  stats({ Vertices: position.count, Triangles: index.count / 3, 'Shared arrays': shared.filter(Boolean).length + '/5' })
  return geometry
}

/** Draw the indexed triangles from the bottom tier up, skipping faces turned away from the camera. */
function paint(canvas: HTMLCanvasElement, geometry: SurfaceGeometry, wire: boolean, bounds: boolean) {
  const { min, max } = geometry.boundingBox!
  const ctx = drawing(canvas, 590, 330 + max.y * 30)
  studio(ctx)
  const project = (x: number, y: number, z: number): Point => [(x - z) * 24, (x + z) * 11 - (y - max.y / 2) * 30 + 20]
  const { position, normal } = geometry.attributes
  const indices = geometry.index!.array
  const point = (i: number) => project(position.getX(i), position.getY(i), position.getZ(i))
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i], b = indices[i + 1], c = indices[i + 2]
    if (normal.getX(a) + normal.getY(a) + normal.getZ(a) <= 0) continue
    const level = Math.max(position.getY(a), position.getY(b), position.getY(c)) / max.y
    const light = 22 + 15 * level + 28 * normal.getY(a) + 15 * normal.getZ(a)
    ctx.fillStyle = `hsl(${level === 1 ? 36 : 213 - 32 * level} 72% ${light}%)`
    ctx.strokeStyle = wire ? '#ffffffa6' : ctx.fillStyle
    path(ctx, [point(a), point(b), point(c)])
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  if (!bounds) return
  ctx.strokeStyle = '#acd2eb'
  ctx.setLineDash([6, 5])
  ctx.lineWidth = 1.5
  for (const y of [min.y, max.y]) {
    path(ctx, [project(min.x, y, min.z), project(max.x, y, min.z), project(max.x, y, max.z), project(min.x, y, max.z)])
    ctx.closePath()
    ctx.stroke()
  }
  for (const x of [min.x, max.x]) for (const z of [min.z, max.z]) {
    path(ctx, [project(x, min.y, z), project(x, max.y, z)])
    ctx.stroke()
  }
}

export default function surfaceGeometry({ canvas, slider, toggle, frame, stats, onDispose }: DemoContext) {
  const tiers = slider('Tiers', 2, 8, 6)
  const height = slider('Tier height', .3, 1.2, .9, .1)
  const wire = toggle('Wireframe', false)
  const bounds = toggle('Bounds', true)
  let geometry: SurfaceGeometry | undefined
  let shape = '', previous = ''
  onDispose(() => geometry?.dispose())
  frame(() => {
    const size = [tiers(), height()].join()
    const state = [size, wire(), bounds(), canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    if (!geometry || size !== shape) {
      shape = size
      geometry?.dispose()
      geometry = pyramid(tiers(), height(), stats)
    }
    paint(canvas, geometry, wire(), bounds())
  }, 'on-demand')
}
