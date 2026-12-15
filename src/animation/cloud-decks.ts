interface Weather { cloud: number, rain: number, snow: number, storms: number }

const layer = () => ({ base: 0, thickness: 0, cover: 0, weight: 1 })

/** Two precipitation-driven cloud layers. Each sample overwrites the previous pair. */
export class CloudDecks {
  private readonly layers = [layer(), layer()] as const

  constructor(private readonly unitsPerMeter = 1) {
    if (!Number.isFinite(unitsPerMeter) || unitsPerMeter <= 0) throw new RangeError('Expected a positive scale.')
  }

  sample({ cloud, rain, snow, storms }: Weather) {
    const front = Math.max(rain, snow * .9, storms)
    const [low, high] = this.layers
    low.base = (482 - 279 * front) * this.unitsPerMeter
    low.thickness = (110 + 151 * front) * this.unitsPerMeter
    low.cover = cloud
    high.base = (904 - 146 * front) * this.unitsPerMeter
    high.thickness = (140 + 104 * front) * this.unitsPerMeter
    high.cover = cloud * .78 + front * .16
    high.weight = Math.min(1, cloud * 2.15 + front * .42)
    return this.layers
  }
}
