import { Drape, drapeTarget, hemOffsets } from 'slop3.js/animation/drape'
import type { DemoContext } from '../context.js'
import { drawing, path, type Point } from '../drawing.js'

const rows = 26, columns = 30

/** Bake both relative offsets once. Every frame changes only their weights. */
function panel() {
  const cut = { pinY: .2, width: .48, drop: .4 }
  return Array.from({ length: rows + 1 }, (_, row) => Array.from({ length: columns + 1 }, (_, column) => {
    const u = column / columns, v = row / rows
    const x = (u - .5) * (.32 + .17 * v), y = .2 - .4 * v
    const bend = hemOffsets(x, y, cut)
    return (pull: number, sway: number): Point => {
      const delta = (i: number) => bend ? pull * bend.trailing[i] + sway * bend.sideways[i] : 0
      const z = delta(2) + .012 * Math.sin(31 * u + 2.3 * v - pull) * v
      return [620 * (x + delta(0) - .6 * delta(2)), -690 * (y + delta(1) - .27 * z)]
    }
  }))
}

export default function drape(demo: DemoContext) {
  const wind = demo.slider('Pull', 0, 1.5, .69, .01)
  const gust = demo.slider('Swing', 0, 1.25, .73, .01)
  const speed = demo.slider('Pace', .2, 2.8, .82, .01)
  const stop = demo.toggle('Release', false)
  const grid = panel()
  let cloth: Drape, time = 0
  let lastPull = 0, lastSwing = 0
  demo.frame(dt => {
    time += dt * speed()
    const [a, b] = stop() ? [0, 0] : drapeTarget(time + .21 * speed(), wind(), wind() * .31, gust())
    if (!cloth || (!dt && (a !== lastPull || b !== lastSwing))) cloth = new Drape([a, b])
    lastPull = a
    lastSwing = b
    const [pull, sway] = cloth.step(dt, a, b)
    const ctx = drawing(demo.canvas, 640, 420)
    const points = grid.map(row => row.map(point => point(pull, sway)))
    ctx.strokeStyle = '#3b2944'
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    path(ctx, [[-145, -140], [144, -140]])
    ctx.stroke()
    ctx.lineWidth = .95
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < columns; i++) {
        const row = points[j], next = points[j + 1]
        const light = 7 * Math.sin(i * 1.03 - pull + j * .09)
        const trim = j === 0 || i === 1 || i === columns - 2 || j === rows - 2
        const diamond = Math.abs(i - columns * .5 + .5) + Math.abs(j - rows * .5 + .5)
        ctx.fillStyle = trim || diamond === 7 || diamond < 4
          ? `hsl(40 93% ${64 + light}%)` : `hsl(349 79% ${47 + light - j * .34}%)`
        ctx.strokeStyle = ctx.fillStyle
        path(ctx, [row[i], row[i + 1], next[i + 1], next[i]])
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
      }
    }
    demo.stats({ Pull: pull.toFixed(2), Swing: sway.toFixed(2), Pins: columns + 1 })
  })
}
