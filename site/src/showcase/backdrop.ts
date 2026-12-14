import { oceanWaves } from 'slop3.js/webgpu/ocean-waves'
import { uniformLayout } from 'slop3.js/webgpu/uniform-block'
import { motion } from './motion.js'
import shader from './backdrop.wgsl?raw'

export const backdropSize = { width: 1600, height: 760 }
export const grid = { columns: 192, rows: 72 }
const wave = oceanWaves({ mainFrequency: .62, crossFrequency: 1.13, crossHeight: .42 })
const layout = uniformLayout('Surface', { vectors: ['phase'] })
export const waveSource = [layout.wgsl, wave.phases, `const columns = ${grid.columns}u; const rows = ${grid.rows}u;`, shader].join('\n')

export function waveFrame(canvas: HTMLCanvasElement) {
  const frame = layout.create()
  return (time: number) => {
    const zoom = backdropSize.width / backdropSize.height * canvas.height / canvas.width
    frame.set('phase', time, zoom, canvas.width, canvas.height)
    return frame.data
  }
}

/** Use the same pause and visibility clock as the cube. Page movement advances the wave phase. */
export async function animateBackdrop(device: GPUDevice | undefined, canvas: HTMLCanvasElement, playing: () => boolean,
  signal: AbortSignal, fail: (error: unknown) => void) {
  if (signal.aborted) return
  const view = device ? await backdrop(device, canvas) : await (await import('./gl-backdrop.js')).glBackdrop(canvas)
  if (signal.aborted) {
    view.dispose()
    return
  }
  let shift = 0
  const request = motion(canvas, view.draw, playing, (time, dt, still) => {
    if (!still) shift += (scrollY * .004 - shift) * (dt ? 1 - Math.exp(-8 * dt) : 1)
    return time + shift
  }, signal, fail)
  return { request, dispose: view.dispose }
}

/** Displace one strip per row on the GPU. The live view and static artwork share this pass. */
export async function backdrop(device: GPUDevice, canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgpu')
  if (!context) throw new Error('WebGPU background unavailable.')
  const format = navigator.gpu.getPreferredCanvasFormat()
  const module = device.createShaderModule({
    label: 'Hero swell',
    code: waveSource,
  })
  const blend: GPUBlendComponent = { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }
  const pipeline = await device.createRenderPipelineAsync({
    layout: 'auto',
    vertex: { module, entryPoint: 'vertex' },
    fragment: { module, entryPoint: 'pixel', targets: [{ format, blend: { color: blend, alpha: blend } }] },
    primitive: { topology: 'triangle-strip' },
  })
  context.configure({ device, format })
  const frame = waveFrame(canvas)
  const buffer = device.createBuffer({ size: layout.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  const input = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer } }],
  })

  function draw(time: number) {
    device.queue.writeBuffer(buffer, 0, frame(time))
    const encoder = device.createCommandEncoder()
    const view = context!.getCurrentTexture().createView()
    const pass = encoder.beginRenderPass({
      colorAttachments: [{ view, clearValue: [1, 1, 1, 1], loadOp: 'clear', storeOp: 'store' }],
    })
    pass.setPipeline(pipeline)
    pass.setBindGroup(0, input)
    pass.draw(2 * (grid.columns + 1), grid.rows)
    pass.end()
    device.queue.submit([encoder.finish()])
  }

  function dispose() {
    context!.unconfigure()
    buffer.destroy()
  }
  return { draw, dispose }
}
