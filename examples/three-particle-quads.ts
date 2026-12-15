import { particleQuads } from 'slop3.js/three/particle-quads'

export function showers(visible: number) {
  let state = 73
  const drops = particleQuads(160, () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 2 ** 32
  })
  drops.instanceCount = Math.max(0, Math.min(160, Math.floor(visible)))
  return drops
}
