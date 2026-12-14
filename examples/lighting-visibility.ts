import { LightProbes } from 'slop3.js/lighting/visibility'

export function spill(open: (x: number, z: number) => boolean,
  inView: (x: number, z: number) => boolean, probes: number) {
  const tested: [number, number][] = []
  const view = new LightProbes(
    (x, y, z) => y === 0 && open(x, z),
    ([x, , z]) => {
      tested.push([x, z])
      return inView(x, z)
    },
    { cellsPerLight: 128, probes },
  )
  const nearby = (x: number, z: number, range: number) => view.near([x, 0, z], range)
  return { nearby, tested }
}
