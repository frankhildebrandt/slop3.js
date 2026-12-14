import { expect, test } from 'vitest'
import { ParticlePool, type Particle } from '../src/animation/particles.js'

function mote(name: string, lifetime: number, gravity?: number): Particle & { name: string } {
  return { name, lifetime, gravity, position: [0, 2, 0], velocity: [1, 0, -1], age: 0 }
}

test('the pool advances velocity before position and preserves custom payloads in emission order', () => {
  const pool = new ParticlePool<ReturnType<typeof mote>>(4, 4)
  pool.add(mote('a', 2))
  pool.add(mote('b', .5))
  pool.add(mote('c', 1, -2))
  pool.update(.5)
  expect(pool.items.map(p => p.name)).toEqual(['a', 'c'])
  expect(pool.items[0].position).toEqual([.5, 1, -.5])
  expect(pool.items[1].position).toEqual([.5, 2.5, -.5])
  pool.update(.5)
  expect(pool.items[0].position).toEqual([1, -1, -1])
  expect(pool.items).toHaveLength(1)
})

test('the oldest entry makes room and the same live view can be cleared and reused', () => {
  const pool = new ParticlePool(2)
  const view = pool.items
  const a = mote('a', 2), b = mote('b', 1, 0), c = mote('c', 3)
  pool.add(a)
  pool.add(b)
  pool.add(c)
  expect(view).toEqual([b, c])
  expect(() => pool.update(-1)).toThrow(RangeError)
  pool.update(.5)
  expect(b.position[1]).toBe(2)
  expect(a.age).toBe(0)
  pool.clear()
  expect(view).toHaveLength(0)
  pool.add(a)
  expect(view[0]).toBe(a)
  expect(() => new ParticlePool(0)).toThrow(RangeError)
})

test('invalid emissions never evict a live particle', () => {
  const pool = new ParticlePool(1)
  const live = mote('live', 1)
  pool.add(live)
  for (const invalid of [mote('expired', 0), mote('invalid', NaN), mote('gravity', 1, Infinity),
    { ...live, age: -1 }, { ...live, age: 1 }]) {
    expect(() => pool.add(invalid)).toThrow(RangeError)
    expect(pool.items[0]).toBe(live)
  }
})
