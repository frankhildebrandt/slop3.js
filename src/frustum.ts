export type Point3 = readonly [number, number, number]
/** Minimum and maximum corners of a local axis-aligned bounding box. */
export type Bounds = readonly [min: Point3, max: Point3]

/** Transform one column of the view matrix into clip space, preserving double precision. */
function component(projection: ArrayLike<number>, view: ArrayLike<number>, row: number, offset: number) {
  return projection[row] * view[offset] + projection[row + 4] * view[offset + 1] +
    projection[row + 8] * view[offset + 2] + projection[row + 12] * view[offset + 3]
}

/** WebGPU frustum for column-major projection and view matrices. Call update before testing boxes. */
export class Frustum {
  private readonly planes = new Float64Array(24)

  /** WebGPU clips x and y to ±w and z to [0,w]. The mirror may replace the entire z row. */
  update(projection: ArrayLike<number>, view: ArrayLike<number>) {
    const p = this.planes
    for (let column = 0; column < 4; column++) {
      const offset = column * 4
      const x = component(projection, view, 0, offset), y = component(projection, view, 1, offset)
      const z = component(projection, view, 2, offset), w = component(projection, view, 3, offset)
      p[column] = w - x
      p[column + 4] = w + x
      p[column + 8] = w + y
      p[column + 12] = w - y
      p[column + 16] = w - z
      p[column + 20] = z
    }
    for (let i = 0; i < p.length; i += 4) {
      const inverse = 1 / Math.sqrt(p[i] * p[i] + p[i + 1] * p[i + 1] + p[i + 2] * p[i + 2])
      for (let k = i; k < i + 4; k++) p[k] *= inverse
    }
  }

  /** Reject a box only if even its most inward corner is outside one plane. */
  intersects(bounds: Bounds, x = 0, y = 0, z = 0) {
    const p = this.planes
    for (let i = 0; i < p.length; i += 4) {
      const a = p[i], b = p[i + 1], c = p[i + 2]
      const px = x + bounds[a > 0 ? 1 : 0][0]
      const py = y + bounds[b > 0 ? 1 : 0][1]
      const pz = z + bounds[c > 0 ? 1 : 0][2]
      if (a * px + b * py + c * pz + p[i + 3] < 0) return false
    }
    return true
  }
}
