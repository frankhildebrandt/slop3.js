import { ring } from 'slop3.js/audio/partials'
import { SpectrumCurve } from 'slop3.js/audio/spectrum-curve'

const rate = 22050

export function pluck(root: number) {
  const partials = [[1, .5, 2], [2, .3, 4], [3, .2, 7], [5, .12, 11]] as const
  return Float32Array.from({ length: rate }, (_, i) => ring(i / rate, root, partials))
}

/** Read one curve per playback position. Copy each result because the next call reuses it. */
export function afterglow(root: number, seconds: readonly number[]) {
  const samples = pluck(root), analyzer = new SpectrumCurve(rate, { size: 2048, quietestDb: -60 })
  return seconds.map(position => analyzer.read(samples, position).slice())
}
