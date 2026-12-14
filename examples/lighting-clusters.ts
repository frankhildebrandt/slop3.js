import { clusterLights } from 'slop3.js/lighting/clusters'

type Beacon = { cell: readonly [number, number, number] }

export function beacons<T extends Beacon>(lamps: readonly T[], limit: number) {
  return clusterLights(lamps, limit).map(({ source, count }) => ({
    source, count, radius: 1 + Math.sqrt(count),
  }))
}
