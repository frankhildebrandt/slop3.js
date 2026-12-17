import { SnapshotPair } from 'slop3.js/simulation/snapshots'

export function position(progress: number, gap: number) {
  const poses = new SnapshotPair<number, number>(.3)
  poses.receive(0).set(1, 0)
  poses.receive(gap).set(1, 10)
  return poses.sample(1, gap + progress, (a, b, t) => a + (b - a) * t)
}
