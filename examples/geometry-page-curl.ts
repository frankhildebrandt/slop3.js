import { curlPage } from 'slop3.js/geometry/page-curl'

/** A ruled sheet with an angled fold. Reuse the posed coordinates on the next frame. */
export function sheet(columns = 48, rows = 24) {
  const flat = new Float32Array((columns + 1) * (rows + 1) * 3)
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= columns; x++) {
      const i = (y * (columns + 1) + x) * 3
      flat[i] = 4 * x / columns
      flat[i + 1] = 2 * y / rows - 1
    }
  }
  const posed = new Float32Array(flat.length)
  return (crease: number, radius = .32) =>
    curlPage(flat, { origin: [crease, 0], direction: [1, .2], radius }, posed)
}
