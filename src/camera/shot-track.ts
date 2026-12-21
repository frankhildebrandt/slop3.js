import { CueTrack } from '../animation/cue-track.js'
import { smooth } from '../animation/interpolation.js'

export interface Shot<T> {
  start: number
  image: T
  /** A point in [0,1]² that stays fixed in the viewport. The default is the center. */
  anchor?: readonly [x: number, y: number]
  /** Magnification at entry and exit. Both default to one. */
  zoom?: readonly [enter: number, leave: number]
  /** Seconds at the beginning of this shot to fade from the last frame of its predecessor. */
  dissolve?: number
}

function crop<T>({ image, anchor = [.5, .5], zoom = [1, 1] }: Shot<T>, progress: number) {
  const t = .5 * (progress + smooth(progress))
  const size = 1 / ((1 - t) * zoom[0] + t * zoom[1])
  return { image, x: anchor[0] * (1 - size), y: anchor[1] * (1 - size), size }
}

/** Seek crops and dissolves for a sequence of images with the same aspect ratio as the viewport. */
export class ShotTrack<T> {
  private readonly cues
  private readonly exits

  constructor(shots: readonly Shot<T>[], end: number) {
    const entries = shots.map(({ start, image, anchor, zoom, dissolve = 0 }, i) => {
      const stop = shots[i + 1]?.start ?? end
      if (anchor && !(anchor[0] >= 0 && anchor[0] <= 1 && anchor[1] >= 0 && anchor[1] <= 1)) {
        throw new RangeError('Expected a normalized anchor.')
      }
      if (zoom && !(zoom[0] >= 1 && zoom[0] < Infinity && zoom[1] >= 1 && zoom[1] < Infinity)) {
        throw new RangeError('Expected zoom of at least one.')
      }
      if (!(dissolve >= 0 && dissolve <= stop - start) || (!i && dissolve)) {
        throw new RangeError('A dissolve needs a previous shot and must fit inside the new one.')
      }
      const shot: Shot<T> = { start, image, anchor: anchor && [...anchor], zoom: zoom && [...zoom], dissolve }
      return [start, shot] as const
    })
    this.cues = new CueTrack(entries, end)
    this.exits = entries.map(([, shot]) => crop(shot, 1))
  }

  /** Map viewport UV to source UV as [x, y] + size * uv. Mix from previous to current in linear light. */
  at(seconds: number) {
    const cue = this.cues.at(seconds)
    if (!cue) return
    const { value, progress, index, age } = cue
    const weight = value.dissolve ? smooth(age / value.dissolve) : 1
    const previous = weight < 1 ? { ...this.exits[index - 1] } : undefined
    return { previous, current: crop(value, progress), mix: weight }
  }
}
