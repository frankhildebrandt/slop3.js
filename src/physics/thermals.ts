import { smooth } from '../animation/interpolation.js'
import { hashAt } from '../materials/hash.js'
import type { Point3 } from '../frustum.js'

export interface ThermalGround { height: number; water: number; heat: number }
interface Wind { east: number; south: number }

const THERMAL_STEP = 144
const THERMAL_DRIFT = .42
const THERMAL_SPREAD = .05

/** Drift seeded thermal columns downwind, retaining sources several cells upwind at altitude. */
export class ThermalField {
  constructor(private readonly seed: number, private readonly floor: number, private readonly ceiling: number,
    private readonly probe: (x: number, z: number) => ThermalGround) {}

  lift([x, y, z]: Point3, seconds: number, weather: Wind, heat: number) {
    if (heat < .04 || y >= this.ceiling) return 0
    const maxHeight = y - this.floor
    const maxRadius = 51 + maxHeight * THERMAL_SPREAD
    const driftX = weather.east * maxHeight * THERMAL_DRIFT, driftZ = weather.south * maxHeight * THERMAL_DRIFT
    const minX = Math.floor((x - Math.max(0, driftX) - maxRadius) / THERMAL_STEP)
    const maxX = Math.floor((x - Math.min(0, driftX) + maxRadius) / THERMAL_STEP)
    const minZ = Math.floor((z - Math.max(0, driftZ) - maxRadius) / THERMAL_STEP)
    const maxZ = Math.floor((z - Math.min(0, driftZ) + maxRadius) / THERMAL_STEP)
    let strongest = 0
    for (let tz = minZ; tz <= maxZ; tz++) for (let tx = minX; tx <= maxX; tx++) {
      const cx = Math.floor(THERMAL_STEP * (tx + .25 + .5 * hashAt(tx, 32, tz, this.seed)))
      const cz = Math.floor(THERMAL_STEP * (tz + .25 + .5 * hashAt(tx, 33, tz, this.seed)))
      const ground = this.probe(cx, cz)
      const height = y - ground.height
      const roll = hashAt(tx, 36, tz, this.seed)
      const strong = roll > .86, medium = roll > .57
      const top = strong ? this.ceiling : Math.min(this.ceiling, ground.height + (medium ? 440 : 183))
      if (ground.height <= ground.water + 1 || height < 1 || y >= top) continue
      const radius = 38 + 13 * hashAt(tx, 34, tz, this.seed) + height * THERMAL_SPREAD
      const drift = height * THERMAL_DRIFT
      const distance = Math.hypot(x - cx - weather.east * drift, z - cz - weather.south * drift)
      if (distance >= radius) continue
      const cycle = .85 + .15 * Math.sin(seconds * .009 + hashAt(tx, 35, tz, this.seed) * Math.PI * 2)
      const power = strong ? 19.5 : medium ? 14.5 : 7 + roll * 5
      const core = smooth((1 - distance / radius) / .76)
      strongest = Math.max(strongest, power * cycle * heat * ground.heat * core
        * smooth(height / 14) * smooth((top - y) / (strong ? 24 : 35)))
    }
    return strongest
  }
}
