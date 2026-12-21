import { scopeSignal } from '../../examples/animation-crt-power.js'
import type { DemoContext } from '../context.js'
import { glow, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import type { Point } from '../drawing.js'
import { label } from './blocks.js'
import { wash, type Pen } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

function sweep(c: Pen, seconds: number) {
  plate(c, -180, -120, 360, 240, wash(c, -120, 120, '#124749', '#153536', '#0b2b35'), 26)
  for (let x = -150; x <= 150; x += 30) stroke(c, [[x, -112], [x, 112]], 1, '#66ddab45')
  for (let y = -90; y <= 90; y += 30) stroke(c, [[-173, y], [173, y]], 1, '#66ddab45')
  const wave: Point[] = Array.from({ length: 333 }, (_, i) => {
    const t = i * .057 + Math.PI * seconds
    return [i - 166, 64 * Math.sin(t) + 18 * Math.sin(t * 3 + .8)]
  })
  stroke(c, wave, 11, '#64ffb231')
  stroke(c, wave, 3, '#afffd5')
}

function display(c: Pen, seconds: number, signal: ReturnType<typeof scopeSignal>) {
  const { width, height, picture, glow } = signal
  c.save()
  c.translate(-53, 0)
  plate(c, -191, -131, 382, 262, '#0a1c2a', 34)
  if (picture > 0) {
    c.save()
    c.globalAlpha = picture
    c.scale(width / 360, height / 240)
    sweep(c, seconds)
    c.restore()
  }
  if (glow > 0) {
    c.globalAlpha = glow
    c.shadowColor = '#68ffcb'
    c.shadowBlur = 20
    plate(c, -width / 2, -height / 2, width, height, '#dfffee')
  }
  c.restore()
}

export default function preview(demo: DemoContext) {
  const duration = demo.slider('Transition (s)', .3, 1.9, 1, .05)
  timeline(demo, 6, 1.73, (c, seconds) => {
    const signal = scopeSignal(seconds, duration())
    plate(c, -268, -156, 536, 312, wash(c, -156, 156, '#597591', '#2d4967', '#213751'), 30)
    display(c, seconds, signal)
    label(c, [202, -113], 'CH 01', '#e4f6ff', 16)
    glow(c, [202, -80], 20, signal.picture ? '#66ffc2' : '#ff875e')
    for (const y of [-12, 78]) {
      marker(c, [202, y], 33, '#10223b')
      ring(c, [202, y], 32, '#82a5c1', 3)
      const phase = -2.35 + 4.7 * (y < 0 ? signal.height / 240 : signal.width / 360)
      stroke(c, [[202, y], [202 + 26 * Math.sin(phase), y - 26 * Math.cos(phase)]], 4, '#acd4ef')
    }
    demo.stats({ Width: signal.width.toFixed(1), Height: signal.height.toFixed(1), Glow: signal.glow.toFixed(2) })
  })
}
