import { installNativePass, type NativePass } from 'slop3.js/three/native-pass'
import { Color, DoubleSide, Float32BufferAttribute, IcosahedronGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, RingGeometry } from 'three/webgpu'
import type { DemoContext } from '../context.js'
import { view } from './three.js'

const rings = 4
const segments = 160

/** Emit concentric strips directly into Three's color and depth attachments. */
function ringPipeline(device: GPUDevice, pass: NativePass) {
  const module = device.createShaderModule({ code: /* wgsl */ `
    @group(0) @binding(0) var<uniform> transform: mat4x4f;
    struct Out { @builtin(position) position: vec4f, @location(0) color: vec3f }
    @vertex fn vs(@builtin(vertex_index) i: u32, @builtin(instance_index) ring: u32) -> Out {
      let inner = array(1.73, 1.88, 2.41, 2.68);
      let width = array(.09, .47, .19, .06);
      let colors = array(vec3f(.02,.11,.61), vec3f(.05,.27,.96), vec3f(.07,.73,.89), vec3f(.24,.12,.88));
      let radius = inner[ring] + f32(i % 2u) * width[ring];
      let angle = f32(i / 2u) * 6.2831853 / ${segments}.;
      let p = radius * vec2f(cos(angle), sin(angle));
      return Out(transform * vec4f(p, 0., 1.), colors[ring]);
    }
    @fragment fn fs(input: Out) -> @location(0) vec4f { return vec4f(input.color, 1.); }
  ` })
  return device.createRenderPipeline({
    layout: 'auto',
    vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'fs', targets: [{ format: pass.colorFormat }] },
    primitive: { topology: 'triangle-strip' },
    depthStencil: { format: pass.depthFormat, depthWriteEnabled: true, depthCompare: 'less' },
    multisample: { count: pass.sampleCount },
  })
}

function gasGiant() {
  const geometry = new IcosahedronGeometry(1.25, 5)
  const positions = geometry.attributes.position
  const colors = []
  for (let i = 0; i < positions.count; i += 3) {
    const z = positions.getZ(i) + .07 * Math.sin(positions.getX(i) * 4)
    const c = new Color(0xff652d).lerp(new Color(0xffda81), .5 + .5 * Math.sin(z * 12))
    for (let j = 0; j < 3; j++) colors.push(c.r, c.g, c.b)
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  return new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, flatShading: true }))
}

export default async function nativePass(demo: DemoContext) {
  const { scene, camera, renderer, device, animate, render } = await view(demo, 7.8, 4.2)
  demo.signal.throwIfAborted()
  const planet = gasGiant()
  const moon = new Mesh(new IcosahedronGeometry(.21, 1), new MeshStandardMaterial({ color: 0xa5bcff, flatShading: true }))
  scene.add(planet, moon)
  const webgl = device ? [] : [
    [1.73, .09, .02, .11, .61], [1.88, .47, .05, .27, .96],
    [2.41, .19, .07, .73, .89], [2.68, .06, .24, .12, .88],
  ].map(([inner, width, r, g, b]) => {
    const ring = new Mesh(new RingGeometry(inner, inner + width, segments),
      new MeshBasicMaterial({ color: new Color(r, g, b), side: DoubleSide }))
    scene.add(ring)
    return ring
  })
  const transform = device?.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  demo.onDispose(() => {
    transform?.destroy()
    for (const mesh of [planet, moon, ...webgl]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
  })

  const tilt = demo.slider('Ring tilt', 60, 85, 68)
  const enabled = demo.toggle('Rings', true)
  const rotate = demo.toggle('Orbit', true)
  const plane = new Matrix4()
  const clip = new Matrix4()
  let pipeline: GPURenderPipeline | undefined
  let group: GPUBindGroup | undefined
  let nativeDraws = 0
  if (device && transform) demo.onDispose(installNativePass(renderer, scene, (pass, active) => {
    if (!enabled() || active !== camera) return
    pipeline ??= ringPipeline(device, pass)
    group ??= device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: transform } }],
    })
    clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(plane)
    device.queue.writeBuffer(transform, 0, new Float32Array(clip.elements))
    pass.encoder.setPipeline(pipeline)
    pass.encoder.setBindGroup(0, group)
    pass.encoder.draw(2 * (segments + 1), rings)
    nativeDraws++
    return { calls: 1, triangles: segments * 2 * rings }
  }))

  let phase = .35
  animate(dt => {
    if (rotate()) phase += dt * .42
    planet.rotation.set(-tilt() * Math.PI / 180, 0, .29, 'ZXY')
    plane.makeRotationFromEuler(planet.rotation)
    for (const ring of webgl) {
      ring.rotation.copy(planet.rotation)
      ring.visible = enabled()
    }
    planet.rotateZ(phase * .4)
    moon.position.set(3.12 * Math.cos(phase), 3.12 * Math.sin(phase), 0).applyMatrix4(plane)
    nativeDraws = 0
    const stats = render()
    demo.stats(device
      ? { 'Native draws': nativeDraws, 'Total draws': stats.drawCalls, Triangles: stats.triangles }
      : { Rings: enabled() ? rings : 0, 'Total draws': stats.drawCalls, Triangles: stats.triangles })
  })
}
