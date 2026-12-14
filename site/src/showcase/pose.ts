import { uniformLayout } from 'slop3.js/webgpu/uniform-block'

export interface Pose {
  yaw: number
  pitch: number
  height: number
  spacing: number
  /** Only the modular cube has independent blocks and contact shadows. */
  spread?: number
  blueprint?: number
  lift?: number
  time?: number
}

export const layout = uniformLayout('Frame', { vectors: ['orbit', 'lens', 'motion'] })

/** Pack identical orbit, lens and separation values for both graphics APIs. */
export function writePose(frame: ReturnType<typeof layout.create>, canvas: HTMLCanvasElement,
  { yaw, pitch, height, spacing, spread, blueprint = 0, lift = 0, time = 0 }: Pose) {
  frame.set('orbit', Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch))
  const aspect = canvas.height / canvas.width
  frame.set('lens', aspect, height * Math.max(1, .95 * aspect), spacing, blueprint)
  frame.set('motion', lift, Number(spread !== undefined), time, spread ?? 0)
}
