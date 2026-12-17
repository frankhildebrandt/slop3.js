import { Model, type XYZ } from './model.js'

/** Geometric primitives for the metalwork and masonry in the gallery. */
export class Forms extends Model {
  box([x, y, z]: XYZ, [w, h, d]: XYZ, color: number) {
    const vertex = (i: number): XYZ => [x + (i & 1 ? .5 : -.5) * w, y + (i & 2 ? .5 : -.5) * h,
      z + (i & 4 ? .5 : -.5) * d]
    for (const [a, b, c, e] of [[4, 5, 7, 6], [1, 0, 2, 3], [6, 7, 3, 2], [0, 1, 5, 4], [0, 4, 6, 2], [5, 1, 3, 7]]) {
      this.quad(vertex(a), vertex(b), vertex(c), vertex(e), color)
    }
  }

  rim([x, y, z]: XYZ, radius: number, tube: number, color: number, sides = 48) {
    this.path(Array.from({ length: sides + 1 }, (_, i) => {
      const t = i * Math.PI * 2 / sides
      return [x + radius * Math.cos(t), y + radius * Math.sin(t), z, tube, tube]
    }), color)
  }
}
