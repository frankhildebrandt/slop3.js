import { loft } from 'slop3.js/geometry/loft'
import { sculpt } from 'slop3.js/geometry/sculpt'
import type { DemoContext } from '../context.js'
import { path, type Point } from '../drawing.js'
import { still } from '../still.js'

const jewels = [{ r: .02, g: .64, b: .95 }, { r: .02, g: .14, b: .6 }, { r: .52, g: .07, b: .74 }]

export default function gemstone(demo: DemoContext) {
  const sides = demo.slider('Facets', 4, 23, 9)
  const yaw = demo.slider('Turn', -180, 180, 12)
  const smooth = demo.toggle('Smooth edges', false)
  const blend = demo.toggle('Blend colors', true)
  const mirror = demo.toggle('Mirror', false)
  still(demo, [sides, yaw, () => +smooth(), () => +blend(), () => +mirror()], (ctx, count, angle) => {
    ctx.translate(0, 12)
    ctx.scale(.93, .93)
    const { points, triangles } = loft([
      { y: -169, radius: [0, 0], swatch: 2 }, { y: 31, radius: [182, 182], swatch: 1 },
      { y: 45, radius: [184, 184], swatch: 0 }, { y: 112, radius: [97, 97] },
    ], count)
    const mesh = sculpt({ points, triangles }, jewels, {
      scale: [mirror() ? -1 : 1, 1, 1], smooth: smooth(), blendSwatches: blend(),
    })
    const c = Math.cos(angle * Math.PI / 180), s = Math.sin(angle * Math.PI / 180)
    function rotate(v: number[], i: number) {
      const depth = v[i] * s + v[i + 2] * c
      return [v[i] * c - v[i + 2] * s, .924 * v[i + 1] - .383 * depth, .383 * v[i + 1] + .924 * depth]
    }
    for (let i = 0; i < mesh.positions.length; i += 9) {
      const polygon: Point[] = []
      const rgb = [0, 0, 0]
      for (const j of [i, i + 3, i + 6]) {
        const [x, y] = rotate(mesh.positions, j)
        const [nx, ny, nz] = rotate(mesh.normals, j)
        polygon.push([x, -y])
        const light = .25 + Math.max(0, -.63 * nx + .59 * ny + .53 * nz)
        for (let k = 0; k < 3; k++) rgb[k] += (mesh.colors[j + k] * light + light ** 8 * .14) / 3
      }
      const [a, b, d] = polygon
      if ((b[0] - a[0]) * (d[1] - a[1]) >= (b[1] - a[1]) * (d[0] - a[0])) continue
      path(ctx, polygon)
      ctx.closePath()
      ctx.fillStyle = 'rgb(' + rgb.map(value => Math.round(255 * Math.sqrt(value))).join(' ') + ')'
      ctx.fill()
      ctx.strokeStyle = '#d1f7ff8f'
      ctx.stroke()
    }
    demo.stats({ Facets: count, Vertices: mesh.colors.length / 3, Winding: mirror() ? 'Mirrored' : 'Original' })
  })
}
