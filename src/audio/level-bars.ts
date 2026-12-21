/** Average normalized levels over equal spans. Fractional boundary samples contribute to both bars. */
export function levelBars(levels: ArrayLike<number>, count: number) {
  if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(levels.length) || levels.length < 1) {
    throw new RangeError('Expected levels and a positive whole number of bars.')
  }
  const bars = new Float32Array(count)
  const width = levels.length / count
  for (let i = 0; i < count; i++) {
    const start = i * width, end = Math.min(levels.length, (i + 1) * width)
    let sum = 0
    for (let j = Math.floor(start); j < end; j++) {
      const value = levels[j]
      if (!(value >= 0 && value <= 1)) throw new RangeError('Expected levels in [0, 1].')
      sum += value * (Math.min(j + 1, end) - Math.max(j, start))
    }
    bars[i] = sum / width
  }
  return bars
}
