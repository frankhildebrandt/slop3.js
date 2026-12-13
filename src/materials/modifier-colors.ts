import { clamp, fraction, mix, tint } from './patterns.js'
import type { RGB } from './surface.js'

type Stop = { at: number; color: RGB }

/** Interpolate between strictly increasing stops and extend the endpoint colors. */
export function gradient(stops: readonly Stop[]) {
  if (stops.length < 2) throw new RangeError('Expected at least two color stops.')
  const colors = stops.map<Stop>(({ at, color }, index) => {
    if (clamp(at) !== at || (index && at <= stops[index - 1].at)) {
      throw new RangeError('Expected increasing color stops between zero and one.')
    }
    if (color.length !== 3 || !color.every(c => Number.isFinite(c) && c >= 0 && c <= 255)) {
      throw new RangeError('Expected RGB colors between zero and 255.')
    }
    return { at, color: [...color] }
  })
  return (height: number) => {
    let right = 1
    while (right < colors.length - 1 && height > colors[right].at) right++
    const a = colors[right - 1], b = colors[right]
    return tint(a.color, b.color, (height - a.at) / (b.at - a.at))
  }
}

/** Rotate the hue in HSV, scale saturation and offset brightness in unit values. */
export function colorAdjustment(hue: number, saturation: number, brightness: number) {
  if (![hue, saturation, brightness].every(Number.isFinite) || saturation < 0) {
    throw new RangeError('Expected finite color controls with nonnegative saturation.')
  }
  return ([r, g, b]: RGB): RGB => {
    const max = Math.max(r, g, b), delta = max - Math.min(r, g, b)
    const sector = !delta ? 0 : max === r ? (g - b) / delta :
      max === g ? 2 + (b - r) / delta : 4 + (r - g) / delta
    const angle = 6 * fraction(sector / 6 + hue / (2 * Math.PI))
    const value = clamp(max / 255 + brightness) * 255
    const chroma = max ? clamp(saturation * delta / max) : 0
    const component = (offset: number) => value * mix(1, clamp(Math.abs((angle + offset) % 6 - 3) - 1), chroma)
    return [component(0), component(4), component(2)]
  }
}
