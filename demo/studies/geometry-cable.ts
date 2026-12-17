import { cable } from '../../examples/geometry-cable.js'
import type { DemoContext } from '../context.js'
import type { Point } from '../drawing.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { alpine } from './alpine.js'
import { haze, paint, wash, type Pen } from './paint.js'
import { plate } from './scales.js'
import { label } from './blocks.js'

function tower(ctx: Pen, [x, y]: Point) {
  plate(ctx, x - 29, 171, 58, 15, '#1b2842', 4)
  plate(ctx, x - 32, 184, 64, 800, '#14243a', 2)
  const width = (v: number) => 7 + (v - y) * .067
  for (let v = y; v < 167; v += 25) {
    for (const side of [-1, 1]) {
      const a: Point = [x + width(v) * side, v]
      stroke(ctx, [a, [x - width(v + 25) * side, v + 25]], 3, '#17213c')
      stroke(ctx, [a, [x + width(v + 25) * side, v + 25]], 6, '#17213c')
      stroke(ctx, [a, [x + width(v + 25) * side, v + 25]], 1.6, '#777b99')
    }
    stroke(ctx, [[x - width(v), v], [x + width(v), v]], 3, '#1b2544')
  }
  plate(ctx, x - 23, 167, 46, 9, '#51526b', 1)
  plate(ctx, x - 21, y + 3, 42, 8, '#1d2744', 2)
  plate(ctx, x - 17, y + 3, 34, 2, '#f4c394', 1)
  marker(ctx, [x, y + 5], 8, '#1c2847')
  marker(ctx, [x, y + 5], 3, '#eab073')
  haze(ctx, [x + 15, y + 1], 13, '#fe5b2ab2')
  marker(ctx, [x + 15, y + 1], 2.4, '#ffee99')
}

function cabin(ctx: Pen, [x, y]: Point, angle: number) {
  ctx.translate(x, y)
  stroke(ctx, [[0, 0], [0, 24], [16, 34]], 8, '#17233d')
  stroke(ctx, [[-1, 2], [-1, 23], [12, 31]], 2, '#a2abb2')
  ctx.save()
  ctx.rotate(angle)
  plate(ctx, -23, -8, 46, 11, '#1e2844')
  for (const x of [-16, -7, 7, 16]) marker(ctx, [x, -5], 3, '#ae9b87')
  ctx.restore()
  plate(ctx, -43, 29, 86, 62, '#141d36', 13)
  plate(ctx, -40, 31, 80, 56, '#f35535', 10)
  plate(ctx, -40, 61, 80, 24, '#ad222b', 8)
  plate(ctx, -43, 32, 86, 7, '#ffe0b6', 4)
  for (const left of [-38, -12, 14]) {
    plate(ctx, left, 42, 24, 24, '#17223c', 3)
    ctx.fillStyle = wash(ctx, 43, 63, '#ffe3b4', '#7399ac', '#29375d')
    ctx.fillRect(left + 1, 43, 22, 21)
    paint(ctx, [[left + 1, 43], [left + 14, 43], [left + 2, 60]], '#ffebc77a')
  }
  for (const x of [-25, 16, 25]) {
    marker(ctx, [x, 56], 3.6, '#152642')
    plate(ctx, x - 5, 59, 10, 7, '#152642', 4)
  }
  plate(ctx, -39, 68, 78, 2.8, '#ffcf7e', 1)
  label(ctx, [0, 78], '03', '#ffe6ad', 11)
  for (const x of [-31, 31]) {
    haze(ctx, [x, 78], 24, '#ff7828a6')
    marker(ctx, [x, 78], 3, '#fff2aa')
  }
}

export default function preview(demo: DemoContext) {
  const ratioInput = demo.slider('Sag', 0, .28, .13, .01)
  const progressInput = demo.slider('Cabin', 0, 1, .6, .01)
  still(demo, [ratioInput, progressInput], (ctx, ratio, progress) => {
    fitDiagram(ctx)
    const { car, rope } = cable(progress, ratio)
    const at = ([x, y]: readonly number[]): Point => [(x - 50) * 4.48, 80 - y * 5.18]
    alpine(ctx, true)
    const line = rope.map(at)
    for (const i of [0, 32, 100]) tower(ctx, line[i])
    stroke(ctx, line, 5.4, '#161b33')
    stroke(ctx, line, 1.6, '#bda18e')
    const index = Math.round(progress * 100)
    const a = line[Math.max(index - 1, 0)], b = line[Math.min(index + 1, 100)]
    cabin(ctx, at(car), Math.atan2(b[1] - a[1], b[0] - a[0]))
    demo.stats({ Height: car[1].toFixed(1), Position: car[0].toFixed(1) })
  })
}
