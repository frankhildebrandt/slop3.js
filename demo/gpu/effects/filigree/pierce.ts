import { subtractConvex, type ClipPlane } from 'slop3.js/geometry/clip'
import { subdivideTriangle } from 'slop3.js/geometry/subdivide'

/** One planar panel. Split the curved surface first, then punch a row of eight-pointed stars. */
function punch(x: number, y: number, radius: number, angle: number) {
  const planes = Array.from({ length: 4 }, (_, i): ClipPlane => {
    const a = angle + i * Math.PI / 2, u = Math.cos(a), v = Math.sin(a)
    return [u, v, 0, radius + x * u + y * v]
  })
  const bound = radius * Math.SQRT2
  return (face: number[][]) => {
    if (face.every(v => v[0] < x - bound) || face.every(v => v[0] > x + bound)
      || face.every(v => v[1] < y - bound) || face.every(v => v[1] > y + bound)) return [face]
    return subtractConvex(face, planes)
  }
}

function medallion(y: number, r: number) {
  const cuts = [punch(0, y, r, 0), punch(0, y, r, Math.PI / 4)]
  for (let i = 0; i < 8; i++) {
    const angle = Math.PI * (i + .5) / 4
    cuts.push(punch(1.56*r*Math.cos(angle), y + 1.56*r*Math.sin(angle), .078, angle + Math.PI / 4))
  }
  return cuts
}

export function piercedSheet() {
  const diamond = Math.PI / 4
  const dies = [...medallion(0, .51), ...medallion(1.76, .368), ...medallion(-1.76, .368)]
  for (const side of [-1, 1]) {
    for (const x of [-.62, 0, .62]) {
      dies.push(punch(x, side * 1.04, .11, diamond), punch(x, side * 2.61, .1, diamond))
    }
    for (const y of [-1.76, 1.76]) dies.push(punch(.78*side, y, .11, diamond))
  }
  const a = [-1, -3, 0], b = [1, -3, 0], c = [1, 3, 0], d = [-1, 3, 0]
  const liner = [[a, b, c], [a, c, d]].flatMap(face => subdivideTriangle(face, .375, { maxDepth: 11 }))
  const shell = dies.reduce((faces, cut) => faces.flatMap(cut), liner)
  return { liner, shell }
}
