import { lightPalette } from 'slop3.js/lighting/palette'

export function amber(levels: number, power: number) {
  const words = lightPalette([1, .38, .07], levels, { power })
  const rgba = new Uint8Array(words.buffer)
  return (level: number) => rgba.subarray(4 * level, 4 * (level + 1))
}
