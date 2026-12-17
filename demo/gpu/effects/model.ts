import { indexedNormals } from 'slop3.js/geometry'
import { loft } from 'slop3.js/geometry/loft'
import { tube, type TubeRing } from 'slop3.js/geometry/tube'

export type XYZ = [number, number, number]
type Profile = [y: number, xRadius: number, zRadius?: number, dx?: number, dz?: number]

/** A pole needs only one triangle per sector. Reuse its unit directions across ellipsoids. */
function sphere(sides: number) {
  const count = Math.floor(sides / 2)
  const { points, triangles } = loft(Array.from({ length: count + 1 }, (_, i) => {
    const angle = Math.PI * i / count
    const radius = i === count ? 0 : Math.sin(angle)
    return { y: -Math.cos(angle), radius: [radius, radius] as const }
  }), sides, 0, true)
  const indices = triangles.filter((_, i) => i % 4 !== 3 &&
    (i >= 8 * sides || i % 8 >= 4) && (i < triangles.length - 8 * sides || i % 8 < 4))
  return { points, indices: Uint32Array.from(indices) }
}

/** Corners carry a normal, a 24-bit color and a part number for animation. */
export class Model {
  readonly vertices: number[] = []
  private readonly spheres = new Map<number, ReturnType<typeof sphere>>()
  part = 0

  face(a: XYZ, b: XYZ, c: XYZ, ink: number) {
    const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]
    const i = c[0] - a[0], j = c[1] - a[1], k = c[2] - a[2]
    const nx = y*k - z*j, ny = z*i - x*k, nz = x*j - y*i
    const length = Math.hypot(nx, ny, nz)
    if (length < 1e-9) return
    for (const p of [a, b, c]) this.vertices.push(...p, ink, nx / length, ny / length, nz / length, this.part)
  }

  quad(a: XYZ, b: XYZ, c: XYZ, d: XYZ, ink: number) {
    this.face(a, b, c, ink)
    this.face(c, d, a, ink)
  }

  protected smooth(points: ArrayLike<number>, indices: Uint32Array, normals: Float32Array, ink: number) {
    for (const index of indices) {
      const i = index * 3
      this.vertices.push(points[i], points[i+1], points[i+2], ink, normals[i], normals[i+1], normals[i+2], this.part)
    }
  }

  /** Smooth the walls of round profiles while keeping end caps and low-poly facets flat. */
  private indexed(points: readonly number[], indices: readonly number[], ink: number, sides: number) {
    const p = (i: number): XYZ => [points[i*3], points[i*3+1], points[i*3+2]]
    const end = sides < 10 ? 0 : indices.length - (sides - 2) * 6
    if (end) {
      const body = Uint32Array.from(indices.slice(0, end))
      this.smooth(points, body, indexedNormals(new Float32Array(points), body), ink)
    }
    for (let i = end; i < indices.length; i += 3) {
      this.face(p(indices[i]), p(indices[i+1]), p(indices[i+2]), ink)
    }
  }

  rings([x,y,z]: XYZ, profile: Profile[], ink: number, sides = 16) {
    const { points, triangles } = loft(profile.map(([h, a, b = a, dx = 0, dz = 0]) =>
      ({ y: y+h, center: [x+dx,z+dz], radius: [a,b] })), sides)
    this.indexed(points, triangles.filter((_, i) => i % 4 !== 3), ink, sides)
  }

  oval(center: XYZ, radii: XYZ, ink: number, sides = 12) {
    if (sides < 10 || radii.includes(0)) {
      const count = Math.max(4, Math.floor(sides / 2))
      this.rings(center, Array.from({ length: count+1 }, (_, i) => {
        const t = i / count * Math.PI
        return [-Math.cos(t)*radii[1], Math.sin(t)*radii[0], Math.sin(t)*radii[2]]
      }), ink, sides)
      return
    }
    let template = this.spheres.get(sides)
    if (!template) this.spheres.set(sides, template = sphere(sides))
    const { points, indices } = template
    const positions = points.map((value, i) => center[i % 3] + radii[i % 3] * value)
    const normals = new Float32Array(points.length)
    for (let i = 0; i < points.length; i += 3) {
      const x = points[i] / radii[0], y = points[i+1] / radii[1], z = points[i+2] / radii[2]
      const length = Math.hypot(x, y, z)
      normals[i] = x / length
      normals[i+1] = y / length
      normals[i+2] = z / length
    }
    this.smooth(positions, indices, normals, ink)
  }

  path(rings: TubeRing[], ink: number, sides = 8) {
    const { positions, indices } = tube(rings, sides)
    this.indexed(positions, indices.map(i => i % (sides + 1) === sides ? i - sides : i), ink, sides)
  }

  rod(a: XYZ, b: XYZ, radius: number, ink: number, sides = 8) {
    this.path([[...a,radius,radius],[...b,radius,radius]], ink, sides)
  }
}
