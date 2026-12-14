import { ParticlePool } from 'slop3.js/animation/particles'

export function fountain(count = 70, gravity = 260) {
  const pool = new ParticlePool(count, gravity)
  for (let i = 0; i < count; i++) {
    const phase = i * 2.4
    pool.add({
      position: [0, 0, 0], velocity: [125 * Math.sin(phase), 342 + 90 * Math.cos(phase), 0],
      lifetime: 1.35 + i / count, age: 0,
    })
  }
  return pool
}
