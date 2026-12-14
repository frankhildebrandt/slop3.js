import { twoBone } from 'slop3.js/animation/two-bone'

export function knee(x: number, drop: number, length: number) {
  const { offset, bend, distance } = twoBone(length, length, Math.hypot(x, drop))
  const aim = Math.atan2(x, drop)
  return {
    x: Math.sin(aim + offset) * length,
    y: -Math.cos(aim + offset) * length,
    toeX: Math.sin(aim) * distance,
    toeY: -Math.cos(aim) * distance,
    bend,
  }
}
