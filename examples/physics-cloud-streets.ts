import { cloudStreets, streetLift } from 'slop3.js/physics/cloud-streets'

export function streets(heading: number, heating: number) {
  const weather = { east: Math.cos(heading), south: Math.sin(heading), cloud: .45 }
  const rows = cloudStreets([0, 0, 0], 84, weather, heating, 500, 1400, () => 0)
  return rows.map(row => ({ ...row, lift: streetLift(row, [row.x, row.ceiling - 50, row.z]) }))
}
