import { PoseTracks } from 'slop3.js/three/pose-tracks'

export function sway(amplitude: number) {
  const poses = new PoseTracks(2, 32, phase => amplitude * Math.sin(2 * Math.PI * phase))
  const rotation = poses.rotation('Mast', angle => [0, 0, angle])
  const position = poses.pivot('Mast', [0, -1, 0], () => [0, 0, 0], angle => [0, 0, angle])
  return { rotation, position }
}
