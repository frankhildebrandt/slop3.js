import { hashAt, noise } from 'slop3.js/terrain/noise'
import type { Point } from '../drawing.js'
import { stroke } from '../core/route-drawing.js'
import { haze, oval, paint, wash, type Ink, type Pen } from './paint.js'

/** Fill below the original samples so the visible silhouette follows the profile exactly. */
export function hillside(ctx: Pen, peaks: Point[], color: Ink) {
  const [left, start] = peaks[0], [right, end] = peaks.at(-1)!
  paint(ctx, [[left - 1800, 930], [left - 1800, start], ...peaks, [right + 1800, end], [right + 1800, 930]], color)
}

function summit(ctx: Pen, x: number, y: number, span: number) {
  const profile: Point[] = []
  const seed = Math.floor(x * 7)
  const base = y + span * .75
  for (let i = -48; i <= 48; i++) {
    const t = i / 48, u = x + t * span
    const crag = (noise(i * .21, 0, seed) - .5) * 16 + hashAt(i, 1, 0, seed) * 4
    profile.push([u, y + Math.abs(t) * span * .73 + crag + 29 * (noise(i * .05, 0, seed) - .5)])
  }
  paint(ctx, [...profile, [x + span, base + 200], [x - span, base + 200]], wash(ctx, y, base, '#725b80', '#57587c', '#9c8291'))
  for (let i = 1; i < profile.length; i++) {
    const [u, v] = profile[i], previous = profile[i - 1]
    const slope = u < x ? 1 : -1
    const drop = span * (.14 + noise(i * .18, 5, seed) * .32)
    const foot: Point = [u + slope * drop * .52, v + drop]
    const light = (previous[1] - v) * .2 + (u < x ? .55 : -.23)
    paint(ctx, [previous, [u + .5, v], foot], light > 0 ? '#fbb48d4a' : '#1f345e68')
    const snow = Math.max(0, 1 - (v - y) / (span * .32)) * (.34 + hashAt(i, 3, 0, seed))
    if (snow > 0) paint(ctx, [previous, [u + 1, v], [u + slope * 11 * snow, v + 35 * snow]],
      light > 0 ? '#ffe0bd' : '#abadc9')
  }
}

function forest(ctx: Pen, width: number, layer: number) {
  const color = ['#495072', '#253655', '#102740'][layer]
  const line: Point[] = []
  for (let i = -width; i <= width; i += 3) {
    const y = 110 + layer * 41 - 33 * Math.sin(i / 111 + layer * 4) - 53 * noise(i / 96, 7, layer)
    const height = (5 + 9 * hashAt(i, 4, layer, 22)) * (layer + 1)
    const r = height * .21
    for (let j = 0; j < 3; j++) {
      const w = r * (1 - j * .25), v = y - j * .28 * height
      paint(ctx, [[i - w, v], [i, v - height * .45], [i + w, v]], color)
    }
    line.push([i, y - 2])
  }
  hillside(ctx, line, color)
}

export function dawn(ctx: Pen, dusk = false) {
  const w = Math.ceil(ctx.canvas.width / (2 * ctx.getTransform().a)) + 6
  ctx.fillStyle = dusk
    ? wash(ctx, -214, 75, '#181d48', '#854d7b', '#fc966d', '#fecba1')
    : wash(ctx, -226, 66, '#214471', '#619db5', '#f7be96', '#ffedb9')
  ctx.fillRect(-w, -1800, w * 2, 3600)
  haze(ctx, [-126, -95], 166, '#ffc374d2')
  oval(ctx, [-126, -95], 26, 26, '#fff5c3')
  for (let i = 0; i < 204; i++) {
    const x = w * (2 * hashAt(i, 1, 2, 23) - 1)
    const y = -179 + noise(x * .007, i % 7, 17) * 156 + hashAt(i, 2, 2, 7) * 7
    oval(ctx, [x, y], 4 + 56 * hashAt(i, 0, 0, 32), i % 4 + .44, '#fff6dc1e')
  }
}

/** Fixed world coordinates keep the peaks and foreground trees still while the controls move. */
export function alpine(ctx: Pen, dusk = false) {
  dawn(ctx, dusk)
  const w = Math.ceil(ctx.canvas.width / (2 * ctx.getTransform().a)) + 6
  for (let i = -Math.ceil(w / 131); i <= Math.ceil(w / 131); i++) {
    summit(ctx, i * 131 + 19, -25 - 69 * hashAt(i, 0, 0, 15), 135 + 57 * hashAt(i, 1, 1, 2))
  }
  ctx.fillStyle = wash(ctx, -86, 87, '#ef997700', '#f8ae9457', '#ffdeaeac')
  ctx.fillRect(-w, -88, w * 2, 440)
  for (let i = 0; i < 3; i++) {
    forest(ctx, w, i)
    if (i < 2) {
      ctx.fillStyle = wash(ctx, 48, 169, '#deb7c200', '#b69bad94')
      ctx.fillRect(-w, 42, w * 2, 279)
    }
  }
  haze(ctx, [-126, -94], 139, '#ffd89d69')
}

/** Give path markers a dark keyline on both the bright sky and the mountain silhouettes. */
export function trail(ctx: Pen, points: Point[], color = '#ffefbc') {
  stroke(ctx, points, 7, '#13203cc2')
  stroke(ctx, points, 3.2, color)
}
