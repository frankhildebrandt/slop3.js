import { SkyCache } from 'slop3.js/lighting/sky-cache'

export function overhang(edge: number) {
  return new SkyCache({
    size: 16, border: 2,
    profile: x => x < edge ? 4 : 0,
    direct: (roof, y) => y >= roof ? 1 : 0,
    diffuse: (roof, x, y, z) => y >= roof(x + 1, z) ? .4 : 0,
  })
}
