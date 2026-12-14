import { buoyancy, type BuoyancyState } from 'slop3.js/animation/buoyancy'

const surface = buoyancy()

export function hull(x: number, z: number, water: BuoyancyState) {
  const { height, x: dx, z: dz } = surface(x, z, water)
  return { height, pitch: Math.atan(dx), roll: Math.atan(dz) }
}
