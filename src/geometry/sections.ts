/** Packed XYZ points and triangle records [a, b, c, swatch]. Each index addresses one XYZ point. */
export interface MeshTemplate {
  points: readonly number[]
  triangles: readonly number[]
}

export function checkSections(count: number, sides: number) {
  if (count < 2) throw new RangeError('Expected at least two sections.')
  if (!Number.isSafeInteger(sides) || sides < 3) throw new RangeError('Expected at least three sides per section.')
}

/** Keep the same vertex count at poles so adjacent bands and their swatches retain stable indices. */
export function connectSections(sections: readonly { swatch?: number }[], sides: number,
  caps?: readonly [start: number, end: number]) {
  const triangles: number[] = []
  for (let row = 0; row < sections.length - 1; row++) {
    const swatch = sections[row].swatch ?? 0
    for (let side = 0; side < sides; side++) {
      const a = row * sides + side, b = row * sides + (side + 1) % sides
      triangles.push(a, b + sides, b, swatch, a, a + sides, b + sides, swatch)
    }
  }
  if (caps) {
    const last = (sections.length - 1) * sides
    for (let i = 1; i < sides - 1; i++) triangles.push(0, i, i + 1, caps[0])
    for (let i = 1; i < sides - 1; i++) triangles.push(last, last + i + 1, last + i, caps[1])
  }
  return triangles
}
