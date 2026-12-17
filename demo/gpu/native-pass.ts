import { installNativePass, type NativePass } from 'slop3.js/three/native-pass'
import { IcosahedronGeometry, Matrix4, Mesh, MeshStandardMaterial } from 'three/webgpu'
import { gasGiant } from './gas-giant.js'
import { orbitalRings } from './orbital-rings.js'
import type { DemoContext } from '../context.js'
import { view } from './three.js'

/** Issue one indexed draw into Three's active color and depth attachments. */
function ringPipeline(device: GPUDevice, pass: NativePass) {
  const module = device.createShaderModule({ code: /* wgsl */ `
    @group(0) @binding(0) var<uniform> transform: mat4x4f;
    struct Out { @builtin(position) position: vec4f, @location(0) color: vec3f }
    @vertex fn vs(@location(0) p: vec3f, @location(1) color: vec3f) -> Out {
      return Out(transform * vec4f(p, 1.), color);
    }
    @fragment fn fs(input: Out) -> @location(0) vec4f { return vec4f(input.color, 1.); }
  ` })
  return device.createRenderPipeline({
    layout: 'auto',
    vertex: {
      module, entryPoint: 'vs',
      buffers: [{ arrayStride: 24, attributes: [
        { shaderLocation: 0, format: 'float32x3', offset: 0 },
        { shaderLocation: 1, format: 'float32x3', offset: 12 },
      ] }],
    },
    fragment: { module, entryPoint: 'fs', targets: [{ format: pass.colorFormat }] },
    depthStencil: { format: pass.depthFormat, depthWriteEnabled: true, depthCompare: 'less' },
    multisample: { count: pass.sampleCount },
  })
}

function upload(device: GPUDevice, bytes: Float32Array<ArrayBuffer> | Uint16Array<ArrayBuffer>, usage: number) {
  const buffer = device.createBuffer({ size: bytes.byteLength, usage: usage | GPUBufferUsage.COPY_DST })
  device.queue.writeBuffer(buffer, 0, bytes)
  return buffer
}

export default async function nativePass(demo: DemoContext) {
  const { scene, camera, renderer, device, animate, render } = await view(demo, 7.06, 3.94)
  demo.signal.throwIfAborted()
  const { planet, sky, dispose } = gasGiant()
  const moon = new Mesh(new IcosahedronGeometry(.2, 4),
    new MeshStandardMaterial({ color: 0x9ca6c2, flatShading: true }))
  scene.add(planet, moon, sky)
  const { mesh, vertices, indices, count } = orbitalRings()
  if (!device) scene.add(mesh)
  const position = device && upload(device, vertices, GPUBufferUsage.VERTEX)
  const index = device && upload(device, indices, GPUBufferUsage.INDEX)
  const transform = device?.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  demo.onDispose(() => {
    transform?.destroy()
    position?.destroy()
    index?.destroy()
    dispose()
    for (const part of [planet, moon, sky, mesh]) {
      part.geometry.dispose()
      part.material.dispose()
    }
  })

  const tilt = demo.slider('Ring tilt', 60, 85, 68)
  const enabled = demo.toggle('Rings', true)
  const plane = new Matrix4()
  const clip = new Matrix4()
  let pipeline: GPURenderPipeline | undefined
  let group: GPUBindGroup | undefined
  let nativeDraws = 0
  if (device && transform && position && index) demo.onDispose(installNativePass(renderer, scene, (pass, active) => {
    if (!enabled() || active !== camera) return
    pipeline ??= ringPipeline(device, pass)
    group ??= device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: transform } }],
    })
    clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(plane)
    device.queue.writeBuffer(transform, 0, new Float32Array(clip.elements))
    pass.encoder.setPipeline(pipeline)
    pass.encoder.setBindGroup(0, group)
    pass.encoder.setVertexBuffer(0, position)
    pass.encoder.setIndexBuffer(index, 'uint16')
    pass.encoder.drawIndexed(indices.length)
    nativeDraws++
    return { calls: 1, triangles: indices.length / 3 }
  }))

  let phase = .35
  animate(dt => {
    phase += dt * .42
    planet.rotation.set(-tilt() * Math.PI / 180, 0, .29, 'ZXY')
    plane.makeRotationFromEuler(planet.rotation)
    const aspect = demo.canvas.width / demo.canvas.height
    sky.scale.setScalar(Math.max(1, aspect * 3.94 / 12, 7.06 / (8 * aspect)))
    mesh.rotation.copy(planet.rotation)
    mesh.visible = enabled()
    planet.rotateZ(phase * .4)
    moon.position.set(3.12 * Math.cos(phase), 3.12 * Math.sin(phase), 0).applyMatrix4(plane)
    nativeDraws = 0
    const stats = render()
    demo.stats(device
      ? { 'Native draws': nativeDraws, 'Total draws': stats.drawCalls, Triangles: stats.triangles }
      : { Rings: enabled() ? count : 0, 'Total draws': stats.drawCalls, Triangles: stats.triangles })
  })
}
