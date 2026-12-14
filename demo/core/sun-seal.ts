import { surfaceCavity } from 'slop3.js/geometry/cavity'
import { sculpt } from 'slop3.js/geometry/sculpt'

function ridge(r: number, radius: number, width: number) {
  const distance = (r - radius) / width
  return Math.exp(-distance * distance)
}

/** A hammered sun with a dome, rays, a beaded border and a rolled outer rim. */
function relief(x: number, y: number, rays: number) {
  const r = Math.hypot(x, y), angle = Math.atan2(y, x)
  const wave = Math.cos(angle * rays)
  const blades = ridge(r, .496, .19) * (.52 + .48 * wave)
  const tip = Math.max(0, 1 - Math.abs(r - .54) * 4 - (1 - wave) * .83)
  const beads = ridge(r, .837, .024) * (.5 + .5 * Math.cos(angle * 48))
  return .19 * ridge(r, 0, .22) + .035 * ridge(r, .264, .019)
    + .078 * blades + .076 * tip + .048 * beads
    + .026 * ridge(r, .774, .016) + .05 * ridge(r, .932, .029)
}

/** Store XY normal, signed cavity and height on the grid shared by both rendering APIs. */
export function sunSeal(size: number, rays: number, passes: number) {
  const points: number[] = [], triangles: number[] = []
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const x = 2 * column / (size - 1) - 1, y = 2 * row / (size - 1) - 1
      points.push(x, y, relief(x, y, rays))
      if (row && column) {
        const i = row * size + column, j = i - size
        triangles.push(j - 1, j, i, 0, j - 1, i, i - 1, 0)
      }
    }
  }
  const tile = sculpt({ points, triangles }, [{ r: 1, g: 1, b: 1 }], {
    cavity: (p, n, t, options) => surfaceCavity(p, n, t, { ...options, passes }),
  })
  const pixels = new Uint8ClampedArray(size * size * 4)
  for (let i = 0; i < triangles.length; i += 4) {
    for (let k = 0; k < 3; k++) {
      const v = i / 4 * 3 + k, j = triangles[i + k] * 4
      pixels[j] = 128 + 127 * tile.normals[v * 3]
      pixels[j + 1] = 128 + 127 * tile.normals[v * 3 + 1]
      pixels[j + 2] = 128 + 1100 * tile.cavity[v]
      pixels[j + 3] = 1100 * tile.positions[v * 3 + 2]
    }
  }
  return pixels
}
