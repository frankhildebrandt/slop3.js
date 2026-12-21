import { ShotTrack } from 'slop3.js/camera/shot-track'

/** Move toward a setting sun, then pull back from the moon in another image. */
export function sunset(dissolve: number, zoom: number) {
  return new ShotTrack([
    { start: 0, image: 'day', anchor: [.73, .36], zoom: [1, zoom] },
    { start: 3, image: 'night', anchor: [.29, .3], zoom: [zoom, 1], dissolve },
  ], 6)
}
