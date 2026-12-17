import { supportHeight, ringStand } from 'slop3.js/navigation/footing'

export function nearestLanding(radius: number, gap: number) {
  return ringStand([0, 1, 0], radius, (x, z) => {
    if (Math.hypot(x, z) < gap) return
    return supportHeight(1, 2, y => y === 0 ? 1 : undefined, () => true)
  })
}
