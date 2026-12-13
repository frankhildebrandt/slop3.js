type Pair = readonly [number, number]

export interface WaveSettings {
  mainFrequency?: number
  crossFrequency?: number
  crossHeight?: number
  /** Unit heading of the secondary wave in wind coordinates. */
  crossDirection?: Pair
}

export interface SwellState {
  direction: Pair
  phase: Pair
  swell: number
}

export function waveParameters({ mainFrequency = .41, crossFrequency = .67, crossHeight = .48,
  crossDirection: [alongWind, acrossWind] = [.8, .6] }: WaveSettings) {
  const values = [mainFrequency, crossFrequency, crossHeight, alongWind, acrossWind, crossFrequency * crossHeight]
  if (!values.every(n => Number.isFinite(n) && Number.isFinite(Math.fround(n))) ||
    Math.fround(mainFrequency) <= 0 || Math.fround(crossFrequency) <= 0 || crossHeight < 0 ||
    Math.abs(Math.hypot(alongWind, acrossWind) - 1) > 1e-5) {
    throw new RangeError('Expected positive wave frequencies, a nonnegative height and a unit cross direction.')
  }
  return { mainFrequency, crossFrequency, crossHeight, alongWind, acrossWind }
}

const zero: Pair = [0, 0]
const defaultSea: SwellState = { direction: [1, 0], phase: zero, swell: 1 }

/** Evaluate the same long waves as the GPU on the CPU. Returns height and horizontal partial derivatives. */
export function swellSampler(options: WaveSettings = {}) {
  const { mainFrequency, crossFrequency, crossHeight, alongWind, acrossWind } = waveParameters(options)
  return (x: number, z: number, sea: SwellState = defaultSea, [alongOffset, acrossOffset]: Pair = zero) => {
    const [east, south] = sea.direction
    const crossX = east * alongWind - south * acrossWind, crossZ = east * acrossWind + south * alongWind
    const a = (east * x + south * z + alongOffset) * mainFrequency - sea.phase[0]
    const b = (crossX * x + crossZ * z + alongOffset * alongWind + acrossOffset * acrossWind) * crossFrequency - sea.phase[1]
    const amplitude = sea.swell / (1 + crossHeight)
    const along = Math.cos(a) * mainFrequency * amplitude
    const across = Math.cos(b) * crossFrequency * crossHeight * amplitude
    return {
      height: (Math.sin(a) + crossHeight * Math.sin(b)) * amplitude,
      x: east * along + crossX * across,
      z: south * along + crossZ * across,
    }
  }
}
