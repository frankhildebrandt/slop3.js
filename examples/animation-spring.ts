import { Spring } from 'slop3.js/animation/spring'

export const solidSpacing = 1.1, explodedSpacing = 2.2

/** Keep this closure across frames. Each update returns the spacing between parts in world units. */
export function assemblyMotion() {
  const spacing = new Spring(solidSpacing)
  return (exploded: boolean, elapsedSeconds: number, reducedMotion = false) => {
    const target = exploded ? explodedSpacing : solidSpacing
    return reducedMotion ? spacing.snap(target) : spacing.step(target, elapsedSeconds, 1.45, .82)
  }
}
