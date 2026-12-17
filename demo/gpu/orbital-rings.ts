import { noise } from 'slop3.js/terrain/noise'
import { BufferAttribute, BufferGeometry, DoubleSide, InterleavedBuffer, InterleavedBufferAttribute, Mesh, MeshBasicMaterial } from 'three/webgpu'

const bands = [[1.63, 1.86, 11], [1.89, 2.32, 34], [2.41, 2.64, 13], [2.71, 2.78, 4]]
const segments = 144

/** Both backends draw the same annuli, including gaps and the planet's shadow. */
export function orbitalRings() {
  const points: number[] = [], faces: number[] = []
  for (const [inner, outer, rows] of bands) {
    for (let row = 0; row <= rows; row++) {
      const r = inner + (outer - inner) * row / rows
      const grain = .17 + .87 * noise(143 * r, 1, 21) ** 2 + .34 * Math.sin(12 * r) ** 2
      const ice = Math.max(0, 2.17 - r)
      for (let i = 0; i <= segments; i++) {
        const a = i / segments * 2 * Math.PI
        const x = r * Math.cos(a), y = r * Math.sin(a)
        const distance = Math.hypot(y - x * .15, x * .36)
        const light = x > 0 ? Math.max(.085, Math.min(1, (distance - .98) * 5)) : 1
        const t = grain * light
        const j = points.length / 6, k = j - segments - 1
        points.push(x, y, 0, t * (1 - ice), t * .61, t * (.37 + ice) + .021)
        if (row && i) faces.push(k - 1, j - 1, j, k - 1, j, k)
      }
    }
  }
  const vertices = new Float32Array(points), indices = new Uint16Array(faces)
  const data = new InterleavedBuffer(vertices, 6)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new InterleavedBufferAttribute(data, 3, 0))
  geometry.setAttribute('color', new InterleavedBufferAttribute(data, 3, 3))
  geometry.setIndex(new BufferAttribute(indices, 1))
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }))
  return { mesh, vertices, indices, count: bands.length }
}
