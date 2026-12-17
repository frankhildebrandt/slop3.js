import { trackProfile, profileDistance, profileHeight } from 'slop3.js/navigation/track-profile'

export function railway(x: number, offset: number) {
  const rail = { from: [0, 0], to: [100, 0], heights: [5, 12, 4, 28, 12] } as const
  const track = trackProfile([rail], x, offset)
  const height = profileHeight(rail, profileDistance(rail, x, offset))
  return { height, found: Boolean(track), elevations: rail.heights }
}
