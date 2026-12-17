import { roundedBox } from 'slop3.js/geometry/rounded-box'
import { Model, type XYZ } from './model.js'

/** Geometric primitives for the metalwork and masonry in the gallery. */
export class Forms extends Model {
  box([x, y, z]: XYZ, [w, h, d]: XYZ, color: number, radius = 0) {
    if (radius) {
      const { positions, indices, normals } = roundedBox([w, h, d], radius, 2)
      for (let i = 0; i < positions.length; i += 3) {
        positions[i] += x
        positions[i+1] += y
        positions[i+2] += z
      }
      this.smooth(positions, indices, normals, color)
      return
    }
    const vertex = (i: number): XYZ => [x + (i & 1 ? .5 : -.5) * w, y + (i & 2 ? .5 : -.5) * h,
      z + (i & 4 ? .5 : -.5) * d]
    for (const [a, b, c, e] of [[4, 5, 7, 6], [1, 0, 2, 3], [6, 7, 3, 2], [0, 1, 5, 4], [0, 4, 6, 2], [5, 1, 3, 7]]) {
      this.quad(vertex(a), vertex(b), vertex(c), vertex(e), color)
    }
  }

  rim([x, y, z]: XYZ, radius: number, tube: number, color: number, sides = 48) {
    const steps = tube > .04 ? 12 : 8
    const count = sides * steps
    const positions = new Float32Array(count * 3)
    const normals = new Float32Array(count * 3)
    const indices = new Uint32Array(count * 6)
    for (let i = 0; i < count; i++) {
      const t = Math.floor(i / steps) * Math.PI * 2 / sides
      const a = i % steps * Math.PI * 2 / steps
      const r = radius + tube*Math.cos(a)
      positions.set([x+r*Math.cos(t), y+r*Math.sin(t), z+tube*Math.sin(a)], 3*i)
      normals.set([Math.cos(t)*Math.cos(a), Math.sin(t)*Math.cos(a), Math.sin(a)], 3*i)
      const b = (i + steps) % count, d = (i + 1) % steps ? i+1 : i+1-steps
      const c = (d + steps) % count
      indices.set([i,b,c,i,c,d], i*6)
    }
    this.smooth(positions, indices, normals, color)
  }
}
