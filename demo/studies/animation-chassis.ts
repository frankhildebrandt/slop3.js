import { testRig } from '../../examples/animation-chassis.js'
import type { DemoContext } from '../context.js'
import { marker, stroke } from '../core/route-drawing.js'
import type { Point } from '../drawing.js'
import { gem, label } from './blocks.js'
import { oval, paint } from './paint.js'
import { timeline } from './timeline.js'

/** Four independent jacks tilt one rigid test platform. */
export default function preview(demo: DemoContext) {
  const rise = demo.slider('Ramp height', 0, 70, 46)
  timeline(demo, 6, 1.1, (ctx, time) => {
    const { pose, wheels, track, wheelbase } = testRig(86 * time - 115, rise())
    function project(x: number, y: number, z: number): Point {
      return [z * 1.35 - x * .91, 77 - y + z * .33 + x * .57]
    }

    const top: Point[] = [], bottom: Point[] = []
    for (const i of [2, 0, 3, 1]) {
      const x = (i % 2 ? .5 : -.5) * track
      const z = (i < 2 ? .5 : -.5) * wheelbase
      const level = pose.height + x * Math.tan(pose.roll) / Math.cos(pose.pitch) - z * Math.tan(pose.pitch)
      const foot = project(x, 0, z), jack = project(x, wheels[i] + 30, z)
      const color = gem[i % 2 ? 4 : 1]
      oval(ctx, foot, 42, 17, '#101327')
      stroke(ctx, [foot, jack], 23, '#244469')
      stroke(ctx, [jack, project(x, level + 92, z)], 8, color)
      marker(ctx, jack, 13, color)
      label(ctx, [foot[0], foot[1] + 1], wheels[i].toFixed(0), color, 14)
      top[i] = project(x, level + 109, z)
      bottom[i] = project(x, level + 90, z)
    }
    paint(ctx, [top[1], top[3], bottom[3], bottom[1]], '#3360a2')
    paint(ctx, [top[0], top[1], bottom[1], bottom[0]], '#233961')
    paint(ctx, [top[0], top[1], top[3], top[2]], '#648fed')
    stroke(ctx, [top[2], top[0], top[1], top[3], top[2]], 3, '#c6e7ff')
    for (const [i, point] of top.entries()) marker(ctx, point, 7, gem[i % 2 ? 4 : 1])
    const angle = (radians: number) => (radians * 180 / Math.PI).toFixed(1) + '°'
    demo.stats({ Pitch: angle(pose.pitch), Roll: angle(pose.roll), Twist: pose.twist.toFixed(1) })
  })
}
