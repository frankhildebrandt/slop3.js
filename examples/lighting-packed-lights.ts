import { PackedLights } from 'slop3.js/lighting/packed-lights'

export function lightBuffer(count: number, power: number) {
  const lamps = Array.from({ length: count }, (_, i) => ({
    position: { x: i, y: 0, z: 0 }, distance: 8, decay: 2,
    color: { r: 1, g: .5, b: .1 }, intensity: power, visible: true,
  }))
  const pack = new PackedLights(12)
  const weights = lamps.map((_, i) => 1 - i / 14)
  const upload = pack.update(lamps, weights)
  const repeat = pack.update(lamps, weights)
  return { pack, upload, repeat }
}
