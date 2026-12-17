import { smoothRelief, rockTerraces, expandedRelief } from 'slop3.js/terrain/relief'

export function profile(step: number, gain: number) {
  return Array.from({ length: 128 }, (_, i) => {
    const height = expandedRelief([30, 2, 0, 0, 'canyon', gain], i - 64, 0, .5, 0, 0)
    return { height, terraces: rockTerraces(height, step), cover: smoothRelief(15, 30, height) }
  })
}
