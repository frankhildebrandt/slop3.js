import { FocusTrack, gazeAt } from 'slop3.js/camera/tracking'

type Point = readonly [number, number, number]

export function focus(eye: Point, start: Point, zoom: number) {
  const aim = gazeAt(eye, start)
  const track = new FocusTrack(zoom, 4.5)
  return (seconds: number, position: Point, target?: Point) => {
    track.step(seconds, aim, position, target)
    return { ...aim, zoom: track.zoom }
  }
}
