import { smooth, mix, smoothWindow } from 'slop3.js/animation/interpolation'

export function travel(progress: number) {
  return { linear: mix(0, 1, progress), eased: smooth(progress), opacity: smoothWindow(0, .28, .63, 1, progress) }
}
