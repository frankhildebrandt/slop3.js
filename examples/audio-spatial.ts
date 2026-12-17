import { stereoField } from 'slop3.js/audio/spatial'

export function flyby(x: number, depth: number) {
  return stereoField([x, 0, depth], [0, 0, 0], 0, 12)
}
