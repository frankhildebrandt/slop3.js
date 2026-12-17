import { smooth, mix } from 'slop3.js/animation/interpolation'

export function travel(progress: number) {
  return { linear: mix(0, 1, progress), eased: mix(0, 1, smooth(progress)) }
}
