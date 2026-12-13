import { expect, test } from 'vitest'
import { Vector3 } from 'three'
import { loft, loftContours, type MeshTemplate } from '../src/geometry/loft.js'
import { sweep, type Station } from '../src/geometry/sweep.js'

/** Every face of a closed convex shape points away from its center. */
function facesOutward({ points, triangles }: MeshTemplate, center: Vector3) {
  const at = (i: number) => new Vector3(points[i * 3], points[i * 3 + 1], points[i * 3 + 2])
  for (let i = 0; i < triangles.length; i += 4) {
    const a = at(triangles[i]), b = at(triangles[i + 1]), c = at(triangles[i + 2])
    const normal = b.clone().sub(a).cross(c.clone().sub(a))
    if (normal.lengthSq() < 1e-12) continue
    const middle = a.add(b).add(c).divideScalar(3)
    if (normal.dot(middle.sub(center)) <= 0) return false
  }
  return true
}

test('lofted rings and swept strands face outward', () => {
  expect(facesOutward(loft([{ y: -1, radius: [1, 1] }, { y: 1, radius: [1, 1] }], 12), new Vector3())).toBe(true)
  const strand = sweep([
    { center: [0, -1, 0], facing: [0, 0, 1], width: .4, thickness: .2 },
    { center: [0, 0, 0], facing: [0, 0, 1], width: .4, thickness: .2 },
    { center: [0, 1, 0], facing: [0, 0, 1], width: .4, thickness: .2 },
  ], 10)
  expect(facesOutward(strand, new Vector3())).toBe(true)
})

function swatches({ triangles }: MeshTemplate) {
  return triangles.filter((_, index) => index % 4 === 3)
}

test('loft keeps band slots, shifted centers and pole indices with or without caps', () => {
  const rings = [
    { y: 1, radius: [1, 2], center: [2, 3], swatch: 4 },
    { y: 2, radius: [2, 2], swatch: 5 },
    { y: 3, radius: [0, 0] },
  ] as const
  const open = loft(rings, 4, 7, true)
  expect(open.points.slice(0, 3)).toEqual([3, 1, 3])
  expect(open.points.slice(-12)).toEqual(Array(4).fill([0, 3, 0]).flat())
  expect(swatches(open)).toEqual([...Array(8).fill(4), ...Array(8).fill(5)])
  expect(swatches(loft(rings, 4, 7))).toEqual([...swatches(open), 7, 7, 7, 7])
})

test('matching contours close both ends and join the last side back to the first', () => {
  const plate = loftContours([
    [[-2, -2, -1], [2, -2, -1], [2, 2, -1], [-2, 2, -1]],
    [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]],
  ])
  expect(plate.triangles).toHaveLength(12 * 4)
  expect(plate.triangles.slice(-8)).toEqual([3, 0, 4, 0, 3, 4, 7, 0])
  expect(facesOutward(plate, new Vector3())).toBe(true)
})

const start: Station = { center: [0, 0, 0], facing: [0, 0, 1], width: .5, thickness: .2, swatch: 2 }
const end: Station = { ...start, center: [1, 1, 0], swatch: 3 }

test('sweep uses the path tangent at bends and each endpoint palette for its cap', () => {
  const tube = sweep([start, { ...start, center: [0, 1, 0] }, end], 4)
  expect(tube.points.slice(0, 3)).toEqual([.5, 0, 0])
  expect(tube.points[12]).toBeCloseTo(Math.SQRT1_2 / 2)
  expect(tube.points[13]).toBeCloseTo(1 - Math.SQRT1_2 / 2)
  expect(swatches(tube)).toEqual([...Array(18).fill(2), 3, 3])
})

test('a sweep loop wraps the tangent and uses the last palette to join the first ring without caps', () => {
  const loop: Station[] = [
    { ...start, center: [1, 0, 0] }, { ...start, center: [0, 1, 0] },
    { ...start, center: [-1, 0, 0] }, { ...end, center: [0, -1, 0] },
  ]
  const mesh = sweep(loop, 4, true)
  expect(mesh.points).toHaveLength(4 * 4 * 3)
  expect(mesh.points.slice(0, 3)).toEqual([1.5, 0, 0])
  expect(mesh.points.slice(-12, -9)).toEqual([0, -1.5, 0])
  expect(swatches(mesh)).toEqual([...Array(24).fill(2), ...Array(8).fill(3)])
  expect(mesh.triangles.slice(-8)).toEqual([15, 0, 12, 3, 15, 3, 0, 3])
  expect(() => sweep([start, end], 4, true)).toThrow(RangeError)
  expect(() => sweep([...loop, loop[0]], 4, true)).toThrow(RangeError)
})

test('invalid sections, dimensions and undefined path frames fail before producing a broken mesh', () => {
  const ring = { y: 0, radius: [1, 1] } as const
  expect(() => loft([ring])).toThrow(RangeError)
  expect(() => loft([ring, ring], 2)).toThrow(RangeError)
  expect(() => loft([ring, { y: 1, radius: [1, -1] }])).toThrow(RangeError)
  const outline = [[0, 0, 0], [1, 0, 0], [0, 1, 0]] as const
  expect(() => loftContours([outline, outline.slice(1)])).toThrow(RangeError)
  expect(() => loftContours([outline, [outline[0], outline[1], [0, NaN, 1]]])).toThrow(RangeError)
  expect(() => sweep([start, end], 3.5)).toThrow(RangeError)
  expect(() => sweep([start, start])).toThrow(RangeError)
  expect(() => sweep([start, { ...end, facing: [1, 1, 0] }])).toThrow(RangeError)
  expect(() => sweep([start, { ...end, width: -1 }])).toThrow(RangeError)
})
