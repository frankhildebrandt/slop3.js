import { BeatGrid } from 'slop3.js/audio/beat-grid'

/** Two bars in four seconds. Move the second downbeat to change the tempo of both bars. */
export function performance(change = 2.4) {
  const grid = new BeatGrid([[0, 0], [change, 4], [4, 8]])
  const clicks = Array.from({ length: 8 }, (_, beat) => grid.timeAt(beat))

  function sample(seconds: number) {
    const beat = grid.beatAt(seconds)
    const phase = beat - Math.floor(beat)
    return { beat, phase, pulse: Math.exp(-6 * phase) }
  }
  return { clicks, sample }
}
