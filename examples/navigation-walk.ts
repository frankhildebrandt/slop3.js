import { findPath, wanderPath } from 'slop3.js/navigation/walk'

export function detour(gate: number) {
  const start: [number, number, number] = [.5, 0, .5]
  const stand = (x: number, z: number) => x === 3 && z !== gate ? undefined : 0
  const area = { center: start, radius: 6 }
  return findPath(stand, start, [6.5, 0, .5], area) ?? wanderPath(stand, start, area, .5, 2)
}
