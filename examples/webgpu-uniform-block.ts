import { uniformLayout } from 'slop3.js/webgpu/uniform-block'

/** Include cameraLayout.wgsl in your shader before declaring a uniform of type Camera. */
export const cameraLayout = uniformLayout('Camera', { matrices: ['view'], vectors: ['tint'] })

/** Reuse the same CPU storage for each frame. The caller can upload frame.data with queue.writeBuffer. */
export function cameraBlock() {
  const frame = cameraLayout.create()
  return {
    data: frame.data,
    update(view: ArrayLike<number>, r: number, g: number, b: number) {
      frame.matrix('view', view)
      frame.set('tint', r, g, b, 1)
    },
  }
}
