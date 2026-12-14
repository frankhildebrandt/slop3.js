import { strideAt } from 'slop3.js/animation/stride'

export function foot(phase: number, span: number, lift: number) {
  const step = strideAt(phase, .59)
  return { x: step.travel * span, y: step.rise * lift, pitch: step.pitch }
}
