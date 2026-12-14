import type { Stage } from './stage.js'

/** Upload a tightly packed scalar or RGBA field. Keep its view stable across slider changes. */
export function field(stage: Stage, side: number, format: 'r8unorm' | 'rgba8unorm', depth = 1) {
  const size = { width: side, height: side, depthOrArrayLayers: depth }
  const texture = stage.device.createTexture({
    dimension: depth > 1 ? '3d' : '2d', format, size,
    usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING,
  })
  const layout = { rowsPerImage: side, bytesPerRow: side * (format === 'r8unorm' ? 1 : 4) }
  return {
    view: stage.input(texture),
    update(pixels: Uint8Array<ArrayBuffer>) {
      stage.device.queue.writeTexture({ texture }, pixels, layout, size)
      return this.view
    },
  }
}
