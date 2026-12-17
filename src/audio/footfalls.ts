export type Footfall = 'step' | 'land' | 'wade' | 'splash' | 'climb'
export interface Footstep { event: Footfall; strength: number }

export type MotionMode = 'ground' | 'air' | 'swim' | 'climb' | 'fly'

/** Pace follows swept movement, so holding a key against a wall stays quiet. */
export class FootfallClock {
  private mode?: MotionMode
  private distance = 0
  private peak?: number
  private previousY?: number

  reset() {
    this.mode = undefined
    this.distance = 0
    this.peak = undefined
    this.previousY = undefined
  }

  /** Supply measured travel in the current mode, absolute feet height and sprint status. */
  update(mode: MotionMode, travel: number, y: number, fast = false): Footstep | undefined {
    if (this.previousY !== undefined && Math.abs(y - this.previousY) > 3) this.reset()
    this.previousY = y
    const before = this.mode
    this.mode = mode
    if (mode !== before) this.distance = 0

    if (mode === 'air') {
      if (before === 'ground' || this.peak !== undefined) this.peak = Math.max(y, this.peak ?? y)
      return
    }
    const drop = (this.peak ?? y) - y
    this.peak = undefined
    if (mode === 'fly') return
    if (mode === 'swim' && before && before !== 'swim' && before !== 'fly') {
      return { event: 'splash', strength: Math.min(1, .55 + drop * .15) }
    }
    if (mode === 'ground' && before === 'air' && drop > .35) {
      return { event: 'land', strength: Math.min(1, .52 + drop * .16) }
    }
    this.distance += travel
    const stride = mode === 'ground' ? fast ? 1.36 : 1.12 : mode === 'swim' ? 1.45 : .72
    if (this.distance < stride) return
    this.distance %= stride
    if (mode === 'swim') return { event: 'wade', strength: .6 }
    if (mode === 'climb') return { event: 'climb', strength: .55 }
    return { event: 'step', strength: fast ? .9 : .68 }
  }
}
