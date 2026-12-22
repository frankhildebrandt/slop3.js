import { paperStrip } from 'slop3.js/animation/paper-strip'

/** Feed seven coloured streamers through a party dispenser, then cut them together. */
export function streamers() {
  const ribbons = Array.from({ length: 7 }, (_, i) => ({
    x: (i - 3) * 28, phase: i * 2.4, xyz: new Float32Array(25 * 6),
  }))
  return (time: number, spread: number) => {
    for (const { x, phase, xyz } of ribbons) {
      const feed = Math.min(1, Math.max(0, time))
      const fall = Math.min(1, Math.max(0, (time - 1.24) * (.57 + .09 * Math.cos(phase))))
      paperStrip(feed + fall, { length: 154, width: 23, wind: x / 84 * spread, phase }, xyz)
    }
    return ribbons
  }
}
