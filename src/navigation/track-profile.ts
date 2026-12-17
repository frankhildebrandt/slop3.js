export interface TrackProfile {
  from: readonly [number, number]
  to: readonly [number, number]
  heights: readonly number[]
}

const indexes = new WeakMap<readonly TrackProfile[], Map<string, number[]>>()
const bin = (value: number) => Math.floor(value / 64)
const key = (x: number, z: number) => x + ',' + z

/** Index straight track sections with enough overlap for the rounded train corners. */
function profileIndex(profiles: readonly TrackProfile[]) {
  let index = indexes.get(profiles)
  if (index) return index
  index = new Map<string, number[]>()
  for (const [i, profile] of profiles.entries()) {
    const { from, to } = profile
    if (![...from, ...to].every(n => Number.isFinite(n) && Math.abs(n) < Number.MAX_SAFE_INTEGER)
      || (from[0] !== to[0] && from[1] !== to[1])) {
      throw new RangeError('Track sections must be finite and axis-aligned.')
    }
    for (let z = bin(Math.min(from[1], to[1]) - 4); z <= bin(Math.max(from[1], to[1]) + 4); z++) {
      for (let x = bin(Math.min(from[0], to[0]) - 4); x <= bin(Math.max(from[0], to[0]) + 4); x++) {
        const bucket = key(x, z)
        let entries = index.get(bucket)
        if (!entries) index.set(bucket, entries = [])
        entries.push(i)
      }
    }
  }
  indexes.set(profiles, index)
  return index
}

export function trackProfile<T extends TrackProfile>(profiles: readonly T[], x: number, z: number) {
  const entries = profileIndex(profiles).get(key(bin(x), bin(z)))
  let closest: T | undefined
  let distance = 5
  for (const index of entries ?? []) {
    const profile = profiles[index]
    const { from, to } = profile
    const d = Math.max(0, Math.min(from[0], to[0]) - x, x - Math.max(from[0], to[0])) +
      Math.max(0, Math.min(from[1], to[1]) - z, z - Math.max(from[1], to[1]))
    if (d === 0) return profile
    if (d < distance) { closest = profile; distance = d }
  }
  return closest
}

export function profileDistance({ from, to }: TrackProfile, x: number, z: number) {
  const axis = from[0] === to[0] ? 1 : 0
  return Math.max(0, Math.min(Math.abs(to[axis] - from[axis]),
    ((axis === 0 ? x : z) - from[axis]) * Math.sign(to[axis] - from[axis])))
}

export function profileHeight(section: TrackProfile, distance: number) {
  const { from, to, heights } = section
  const length = Math.abs(to[0] - from[0]) + Math.abs(to[1] - from[1])
  if (!heights.length) throw new RangeError('Expected at least one height.')
  if (!length || heights.length === 1 || distance <= 0) return heights[0]
  if (distance >= length) return heights[heights.length - 1]
  const sample = distance * (heights.length - 1) / length
  const index = Math.min(heights.length - 2, Math.floor(sample))
  return heights[index] + (sample - index) * (heights[index + 1] - heights[index])
}
