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
  ends?: readonly [start: number, end: number] | 'loop') {
  const triangles: number[] = []
  const bands = ends === 'loop' ? sections.length : sections.length - 1
  for (let row = 0; row < bands; row++) {
    const swatch = sections[row].swatch ?? 0
    const current = row * sides, next = (row + 1) % sections.length * sides
    for (let side = 0; side < sides; side++) {
      const right = (side + 1) % sides
      triangles.push(current + side, next + right, current + right, swatch,
        current + side, next + side, next + right, swatch)
    }
  }
  if (ends && ends !== 'loop') {
    const last = (sections.length - 1) * sides
    for (let i = 1; i < sides - 1; i++) triangles.push(0, i, i + 1, ends[0])
    for (let i = 1; i < sides - 1; i++) triangles.push(last, last + i + 1, last + i, ends[1])
  }
  return triangles
}
