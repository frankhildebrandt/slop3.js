import type { Point3 } from '../frustum.js'
import { mix, smooth } from '../animation/interpolation.js'
import type { FlightAir } from './glider.js'

interface Conditions { east: number; south: number; storms: number; wind: number }
export interface WindSample extends FlightAir {
  readonly source?: 'thermal' | 'ridge' | 'street' | 'lee'
}

/** Blend wind, turbulence, updrafts and the downwind shadow of sampled terrain. */
export class Airflow {
  constructor(private readonly terrainStep: number, private readonly windSpeed: number,
    private readonly surface: (x: number, z: number) => number) {
    if (!(terrainStep > 0) || !Number.isFinite(terrainStep)) throw new RangeError('Expected positive sample spacing.')
  }

  clearance([x, y, z]: Point3) { return y - this.relief(x, z) }

  sample([x, , z]: Point3, seconds: number, weather: Conditions, height: number, thermal = 0, street = 0): WindSample {
    const wind = Math.hypot(weather.east, weather.south)
    const flightWind = this.windSpeed * (.78 + .22 * smooth(height / 48))
    const east = weather.east * flightWind, south = weather.south * flightWind
    const gust = .22 + .95 * Math.max(weather.storms, weather.wind * .42)
    const pulse = Math.sin(seconds * 1.38 + x * .043 + z * .027)
    const ridge = this.slopeLift(x, z, height, weather.east, weather.south, wind)
    const lift = Math.max(thermal, street, ridge)
    const lee = Math.min(0, ridge)
    const turbulence = pulse * gust * smooth(wind / .25)
    const up = lift + lee + turbulence - weather.storms * .48
    const source: WindSample['source'] = lee < -1.2 && lift < -lee ? 'lee' : lift < .75 ? undefined
      : lift === thermal ? 'thermal' : lift === street ? 'street' : 'ridge'
    return { east: east + turbulence * .55, south: south + turbulence * .3, up, source }
  }

  private slopeLift(x: number, z: number, height: number, east: number, south: number, wind: number) {
    if (wind < .085 || height > 145) return 0
    const dx = east * 29 / wind, dz = south * 29 / wind
    const slope = (this.relief(x + dx, z + dz) - this.relief(x - dx, z - dz)) / 58
    const strength = wind * smooth((145 - height) / 100) * smooth((height + 8) / 15)
    return strength * Math.max(-4.4, Math.min(7.3, slope * 11))
  }

  private relief(x: number, z: number) {
    const tx = Math.floor(x / this.terrainStep), tz = Math.floor(z / this.terrainStep)
    const dx = x / this.terrainStep - tx, dz = z / this.terrainStep - tz
    const height = (a: number, b: number) => this.surface(a * this.terrainStep, b * this.terrainStep)
    return mix(mix(height(tx, tz), height(tx + 1, tz), dx), mix(height(tx, tz + 1), height(tx + 1, tz + 1), dx), dz)
  }
}
