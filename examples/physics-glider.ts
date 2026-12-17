import { GliderFlight } from 'slop3.js/physics/glider'

export function glide(pitch: number, turn: number) {
  const wing = new GliderFlight(0, 12)
  let x = 0, y = 30, z = 0
  return Array.from({ length: 60 }, () => {
    wing.step(pitch, turn, .05)
    x -= Math.sin(wing.yaw) * wing.speed * .05
    y -= wing.sink * .05
    z -= Math.cos(wing.yaw) * wing.speed * .05
    return [x, y, z]
  })
}
