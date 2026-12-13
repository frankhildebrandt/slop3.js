import { boxUvs } from 'slop3.js/geometry'
import type { Point } from '../drawing.js'

export function checkerboard(ctx: CanvasRenderingContext2D) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 88
  const paint = tile.getContext('2d')!
  paint.fillStyle = '#ffffffa8'
  paint.fillRect(0, 0, 44, 44)
  paint.fillRect(44, 44, 44, 44)
  return ctx.createPattern(tile, 'repeat')!
}

/** Map the unit triangle onto three corners in texture or screen space. */
function basis([x, y]: Point, [bx, by]: Point, [cx, cy]: Point) {
  return new DOMMatrix([bx - x, by - y, cx - x, cy - y, x, y])
}

/** Expand the indices so each triangle can choose its own projection at a shared edge. */
export function projectTexture(pattern: CanvasPattern, positions: Float32Array, indices: Uint16Array) {
  const corners = new Float32Array(indices.length * 3)
  indices.forEach((vertex, i) => corners.set(positions.subarray(3 * vertex, 3 * vertex + 3), 3 * i))
  const uv = boxUvs(corners)
  const at = (i: number): Point => [uv[2 * i], uv[2 * i + 1]]
  return (i: number, a: Point, b: Point, c: Point) => {
    const fromUV = basis(at(i), at(i + 1), at(i + 2)).inverse()
    pattern.setTransform(basis(a, b, c).multiply(fromUV))
    return pattern
  }
}
