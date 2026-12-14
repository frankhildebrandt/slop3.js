import { CameraBoom } from 'slop3.js/camera/boom'

type Point = [number, number, number]

export function chase(distance: number, lift = 0) {
  const boom = new CameraBoom({ distance, lift, step: .08, minimum: .25 })
  return (pivot: Point, yaw: number, dt: number, clear: (p: Point) => boolean) => {
    const forward: Point = [-Math.sin(yaw), 0, -Math.cos(yaw)]
    return boom.position(pivot, forward, yaw, dt, clear) ?? pivot
  }
}
