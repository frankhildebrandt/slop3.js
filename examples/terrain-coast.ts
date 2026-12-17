import { CoastalProfile } from 'slop3.js/terrain/coast'

export function shore(shelf: number) {
  const profile = new CoastalProfile(30, 12, -70)
  return Array.from({ length: 121 }, (_, edge) => {
    const distance = edge - 85
    return distance < -12 ? profile.bed(distance, edge, shelf, -4) : profile.coast(distance, 48)
  })
}
