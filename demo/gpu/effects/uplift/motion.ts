import { Airflow } from 'slop3.js/physics/airflow'
import { GliderFlight } from 'slop3.js/physics/glider'
import { ThermalField } from 'slop3.js/physics/thermals'
import { cloudStreets, streetLift } from 'slop3.js/physics/cloud-streets'
import type { Animation } from '../miniature.js'

/** Integrate a short approach from a fixed pose so scrubbing backwards reproduces each bank. */
export const animate: Animation = () => {
  const surface = (x: number) => 62 * Math.exp(-((x - 154) ** 2) / 3700)
  const flow = new Airflow(8, 8, surface)
  const columns = new ThermalField(13, -10, 500, x => ({ height: surface(x) + 5, water: -7, heat: 1 }))
  return (data, values, time) => {
    const weather = { east: .24 + values[9] * .76, south: .14, wind: values[9], storms: 0, cloud: .51 }
    const position: [number, number, number] = [95 + 29 * Math.sin(time * .35), 115, 72]
    const rows = cloudStreets(position, 84, weather, .12 + .88 * values[11], 350, 1300, surface)
    const thermal = columns.lift(position, time, weather, values[10])
    let street = 0
    for (let i = 0; i < 9; i++) {
      const bank = rows[i * 2]
      street = Math.max(street, streetLift(bank, position))
      data.set([bank.x / 521, bank.z / 1200, bank.strength / 7, bank.ceiling / 1100], (i + 1) * 4)
    }
    const air = flow.sample(position, time, weather, flow.clearance(position), thermal, street)
    const wing = new GliderFlight(-.4, 16)
    for (let i = 0; i < 20; i++) wing.step(.07 * air.up, 2 * values[8] - 1, .05)
    data.set([wing.bank, wing.pitch, wing.yaw, wing.verticalIn(air)])
  }
}
