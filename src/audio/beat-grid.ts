export type BeatAnchor = readonly [seconds: number, beat: number]

/** Map recorded timestamps to fractional beats and back, including pickups and tails. */
export class BeatGrid {
  private readonly anchors: BeatAnchor[]

  constructor(anchors: readonly BeatAnchor[]) {
    if (anchors.length < 2) throw new RangeError('Expected at least two beat anchors.')
    this.anchors = anchors.map(([seconds, beat], i) => {
      if (!Number.isFinite(seconds) || !Number.isFinite(beat) ||
        (i && (seconds <= anchors[i - 1][0] || beat <= anchors[i - 1][1]))) {
        throw new RangeError('Expected finite, strictly increasing times and beats.')
      }
      return [seconds, beat]
    })
  }

  /** Fractional beat at a playback time in seconds. Negative beats are valid. */
  beatAt(seconds: number) { return this.convert(seconds, 0, 1) }

  /** Time in seconds of a beat or subdivision. */
  timeAt(beat: number) { return this.convert(beat, 1, 0) }

  /** Keep the nearest tempo before the first anchor and after the last. */
  private convert(value: number, from: 0 | 1, to: 0 | 1) {
    if (!Number.isFinite(value)) throw new RangeError('Expected a finite position.')
    let lo = 0
    let hi = this.anchors.length - 1
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2)
      if (this.anchors[mid][from] <= value) lo = mid
      else hi = mid
    }
    const a = this.anchors[lo], b = this.anchors[hi]
    if (value === b[from]) return b[to]
    const fraction = (value - a[from]) / (b[from] - a[from])
    return a[to] + fraction * (b[to] - a[to])
  }
}
