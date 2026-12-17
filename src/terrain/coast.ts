import { mix as blend, smoothstep as smooth } from '../animation/interpolation.js'

/** One unit is one grid cell. Distance increases inland. Edge is the distance from the finite map boundary. */
export class CoastalProfile {
  constructor(private readonly sea: number, private readonly shelfHeight: number, private readonly bottom: number) {
    if (!(bottom <= shelfHeight && shelfHeight <= sea && Number.isFinite(sea - bottom))) {
      throw new RangeError('Expected sea level at or above the shelf and ocean bottom.')
    }
  }

  coast(distance: number, inland: number) {
    const shelf = blend(this.shelfHeight, this.sea + 2, smooth(-12, 10, distance))
    return blend(shelf, inland, smooth(10, 30, distance))
  }

  floor(distance: number, edge: number) {
    const depth = Math.max(smooth(17, 56, -distance), 1 - smooth(2, 16, edge))
    return Math.floor(blend(this.shelfHeight, this.bottom, depth))
  }

  bed(distance: number, edge: number, shelf: number, bank: number) {
    const floor = this.floor(distance, edge)
    if (shelf <= 0) return floor
    const shelfFloor = blend(this.bottom, bank, shelf)
    const boundary = blend(this.bottom, this.shelfHeight, smooth(2, 16, edge))
    return Math.floor(Math.min(boundary, Math.max(floor, shelfFloor)))
  }
}
