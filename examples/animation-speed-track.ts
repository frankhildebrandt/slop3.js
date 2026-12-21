import { SpeedTrack } from 'slop3.js/animation/speed-track'

/** A rotor coasts to a stop, holds for a second, then changes direction. */
export function rotor(reverse = -1) {
  const clock = new SpeedTrack([[0, 1], [1, 1], [2, 0], [3, 0], [4, reverse]])
  return (seconds: number) => {
    const { time, speed } = clock.at(seconds)
    return { angle: time * Math.PI * 2, speed }
  }
}
