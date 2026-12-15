import { TileOrder } from 'slop3.js/render/tile-order'

export function approach(size: number, east: number, south: number) {
  const order = new TileOrder()
  const radius = Math.floor(size / 2)
  const cells = Array.from({ length: size ** 2 }, (_, i) => i)
  return order.arrange(cells, { x: -radius, z: -radius, width: size }, east, south)
}
