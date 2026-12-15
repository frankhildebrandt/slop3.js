import { loft } from 'slop3.js/geometry/loft'
import { tube, type TubeRing } from 'slop3.js/geometry/tube'

export type XYZ = [number, number, number]
type Profile = [y: number, xRadius: number, zRadius?: number, dx?: number, dz?: number]

/** Flat-shaded corners carry a 24-bit color and a part number for animation. */
export class Model {
  readonly vertices: number[] = []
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

  private indexed(points: readonly number[], indices: readonly number[], ink: number, stride: number) {
    const p = (i: number): XYZ => [points[i*3], points[i*3+1], points[i*3+2]]
    for (let i = 0; i < indices.length; i += stride) {
      this.face(p(indices[i]), p(indices[i+1]), p(indices[i+2]), ink)
    }
  }

  rings([x,y,z]: XYZ, profile: Profile[], ink: number, sides = 16) {
    const { points, triangles } = loft(profile.map(([h, a, b = a, dx = 0, dz = 0]) =>
      ({ y: y+h, center: [x+dx,z+dz], radius: [a,b] })), sides)
    this.indexed(points, triangles, ink, 4)
  }

  oval(center: XYZ, [w,h,d]: XYZ, ink: number, sides = 12) {
    const count = Math.max(4, Math.floor(sides / 2))
    this.rings(center, Array.from({ length: count+1 }, (_, i) => {
      const t = i / count * Math.PI
      return [-Math.cos(t)*h, Math.sin(t)*w, Math.sin(t)*d]
    }), ink, sides)
  }

  path(rings: TubeRing[], ink: number, sides = 8) {
    const { positions, indices } = tube(rings, sides)
    this.indexed(positions, indices, ink, 3)
  }

  rod(a: XYZ, b: XYZ, radius: number, ink: number, sides = 8) {
    this.path([[...a,radius,radius],[...b,radius,radius]], ink, sides)
  }
}
