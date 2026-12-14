import { context as contextFor } from '../gl/context.js'
import { MeshBatches, type MeshHandle } from 'slop3.js/webgpu/batches'
import type { DemoContext } from '../context.js'
import { gpu } from './device.js'

const maxRadius = 13
const pageSize = 64
const indices = new Uint32Array([
  0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5,
  6, 7, 8, 6, 8, 9, 10, 11, 12, 10, 12, 13,
])

/** The fixed orthographic view needs only the top and two front faces of each prism. */
function prism(x: number, y: number) {
  const vertices: number[] = []
  function add(i: number, top: number, shade: number) {
    const a = i * Math.PI / 3
    vertices.push(x, y, -.54 * Math.sin(a), .54 * Math.cos(a), top, shade)
  }
  for (let i = 0; i < 6; i++) add(i, 1, 1)
  for (const i of [2, 3]) {
    const shade = i === 2 ? .8 : .6
    add(i, 1, shade)
    add(i + 1, 1, shade)
    add(i + 1, 0, shade * .5)
    add(i, 0, shade * .5)
  }
  return new Float32Array(vertices)
}

async function gpuWaves(demo: DemoContext) {
  const { signal, onDispose } = demo
  const { context, device } = await gpu(demo)
  signal.throwIfAborted()
  const format = navigator.gpu.getPreferredCanvasFormat()
  context.configure({ device, format, alphaMode: 'premultiplied' })
  const batches = new MeshBatches(device, {
    vertexStride: 24, verticesPerPage: 14 * pageSize, indicesPerPage: indices.length * pageSize, meshesPerPage: pageSize,
  })
  const module = device.createShaderModule({ code: /* wgsl */ `
    struct Vertex { center: vec2f, corner: vec2f, top: f32, shade: f32 }
    ${batches.wgsl}
    @group(1) @binding(0) var<uniform> wave: vec4f;
    struct Out { @builtin(position) position: vec4f, @location(0) color: vec3f }
    @vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
      let v = pullVertex(i);
      let t = .5 + .5 * sin(.81 * length(v.center) - wave.z);
      let offset = (v.center + v.corner) * vec2f(1., .58);
      let h = v.top * (.45 + t * wave.w) - (.45 + wave.w) * .5;
      let rgb = mix(vec3f(.10, .86, .88), vec3f(.21, .28, .97), t);
      return Out(vec4f((offset + vec2f(0., h)) * wave.xy, 0., 1.), rgb * v.shade);
    }
    @fragment fn fs(input: Out) -> @location(0) vec4f { return vec4f(input.color, 1.); }
  ` })
  const uniforms = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  onDispose(() => uniforms.destroy())
  const layout = device.createBindGroupLayout({
    entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX, buffer: {} }],
  })
  const group = device.createBindGroup({ layout, entries: [{ binding: 0, resource: { buffer: uniforms } }] })
  const pipeline = device.createRenderPipeline({
    layout: device.createPipelineLayout({ bindGroupLayouts: [batches.layout, layout] }),
    vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'fs', targets: [{ format }] },
  })

  function draw(visible: readonly MeshHandle[], values: Float32Array<ArrayBuffer>) {
    device.queue.writeBuffer(uniforms, 0, values)
    const encoder = device.createCommandEncoder()
    const view = context.getCurrentTexture().createView()
    const pass = encoder.beginRenderPass({ colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store' }] })
    pass.setPipeline(pipeline)
    pass.setBindGroup(1, group)
    const stats = batches.draw(pass, visible)
    pass.end()
    device.queue.submit([encoder.finish()])
    return stats
  }
  return {
    upload: (data: Float32Array<ArrayBuffer>, local: Uint32Array<ArrayBuffer>) => batches.upload(data, local),
    draw,
    dispose: () => batches.dispose(),
  }
}

/** Upload in back-to-front order once. Only the visibility list and wave uniforms change. */
export default async function webgpu(demo: DemoContext) {
  const { canvas, slider, toggle } = demo
  const cells = 1 + 3 * maxRadius * (maxRadius + 1)
  const batches = demo.backend === 'webgl2'
    ? (await import('../../examples/webgl-batches.js')).waves(contextFor(demo), cells * 14, cells * indices.length)
    : await gpuWaves(demo)
  demo.onDispose(batches.dispose)
  demo.signal.throwIfAborted()
  const field: { radius: number, handle: MeshHandle }[] = []
  for (let r = maxRadius; r >= -maxRadius; r--) {
    for (let q = -maxRadius; q <= maxRadius; q++) {
      const radius = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r))
      if (radius > maxRadius) continue
      const handle = batches.upload(prism(q + r / 2, r * Math.sqrt(3) / 2), indices)
      field.push({ radius, handle })
    }
  }
  const radius = slider('Visible radius', 3, maxRadius, 9)
  const height = slider('Wave height', 0, 3, 1.5, .1)
  const play = toggle('Animate', true)
  let time = 0, previousRadius = 0
  let visible: MeshHandle[] = []
  const wave = new Float32Array(4)
  demo.frame(dt => {
    if (play()) time += dt * 1.9
    if (previousRadius !== radius()) {
      previousRadius = radius()
      visible = field.filter(cell => cell.radius <= previousRadius).map(cell => cell.handle)
    }
    const { width: w, height: h } = canvas
    const scale = 1.65 * Math.min(w / (2 * radius() + 1), h / (radius() + 1.1 + height()))
    wave.set([scale / w, scale / h, time, height()])
    const stats = batches.draw(visible, wave)
    demo.stats({ Meshes: visible.length, 'Draw calls': stats.calls, Triangles: stats.triangles })
  })
}
