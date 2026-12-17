import { ExposureHealth } from 'slop3.js/simulation/health'

export function dive(grace: number) {
  const health = new ExposureHealth(100, grace)
  return Array.from({ length: 60 }, (_, i) => {
    health.tick(.25, i < 40 ? -15 : 12, i < 40)
    return health.snapshot()
  })
}
