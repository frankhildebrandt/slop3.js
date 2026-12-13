import { mist } from '../../../examples/webgpu-ground-mist.js'
import { paint, type Compose } from './stage.js'
import { field, billows } from './field.js'
import { perspective } from './perspective.js'
import { blades } from './meadow/blades.js'
import { sprites } from './meadow/sprites.js'
import { sky } from './meadow/sky.js'

const camera = perspective + /* wgsl */ `
  fn meadowCamera() -> mat4x4f {
    let eye = vec3f(.46 - u.travel + u.look.x*.34, 1.38-u.travel*.46, 5.8 - u.travel * 4.);
    return basis(eye, vec3f(u.look.x*1.25, 1.32+u.look.y*.66, -8.));
  }
`
const background = sky + /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> Surface {
    let c = meadowCamera();
    let rd = (c * vec4f(viewRay(pixel.xy/u.size),0.)).xyz;
    let distanceZ = select(95., min(95., -c[3].y/rd.y),rd.y < -.001);
    let color = mix(vec3f(.015,.018,.043), twilight(normalize(rd)), smoothstep(-.075,.0,rd.y));
    return Surface(vec4f(color,1.), depthOf(distanceZ));
  }
`

const air = [...mist, /* wgsl */ `
  @group(0) @binding(1) var scene: texture_2d<f32>;
  @group(0) @binding(2) var z: texture_depth_2d;
  @group(0) @binding(3) var habitat: texture_2d<f32>;
  @group(0) @binding(4) var cloud: texture_2d<f32>;
  @group(0) @binding(5) var linear: sampler;
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let c = meadowCamera();
    let d = textureLoad(z, vec2i(pixel.xy), 0);
    let end = (c * vec4f(viewPoint(pixel.xy / u.size, d), 1.)).xyz;
    let rgb = textureLoad(scene, vec2i(pixel.xy), 0).rgb;
    let color = fogBank(rgb, c[3].xyz, end, pixel.xy, habitat, cloud, linear, z, vec2f(44.+u.time*.88, 46.), u.knobs.w*.58);
    return finish(film(color * .85), pixel.xy);
  }
`].join('\n')

/** Store 64 light centers in the BA channels of an otherwise flat meadow. */
function centers(device: GPUDevice) {
  const map = new Float32Array(40 * 40 * 4)
  for (let i = 1; i < map.length; i += 4) map[i] = .5
  for (let i = 0; i < 64; i++) {
    const x = (i % 8 - 3.5) * 7, z = (Math.floor(i / 8) - 3.5) * 7
    map[i * 8 + 2] = x * .84 + .86 * Math.sin(i * 4)
    map[i * 8 + 3] = .83
    map[i * 8 + 6] = z * .86 + 1.8 * Math.cos(i * 7)
    map[i * 8 + 7] = 1
  }
  map.set([-1.35, .95, 0., .5, .65, 1.], 35 * 8 + 2)
  map.set([1.58, .86, 0., .5, -.35, 1.], 36 * 8 + 2)
  return field(device, 40, map)
}

const compose: Compose = async stage => {
  const base = { color: 'rgba16float', depth: 'write' } as const
  const [panorama, lawn, points, mist] = await Promise.all([
    stage.layer(camera + background, base),
    stage.layer(camera + blades, { ...base, mesh: { vertices: 18, instances: 256 * 166 } }),
    stage.layer(camera + sprites, { ...base, depth: 'read', blend: 'add', mesh: { vertices: 6, instances: 1560 } }),
    stage.layer(camera + air),
  ])
  const habitat = stage.input(centers(stage.device))
  const noise = stage.input(billows(stage.device))
  const repeat = stage.device.createSampler({ minFilter: 'linear', magFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat' })
  const objects = [panorama(), lawn(habitat), points(habitat)]
  return (w, h) => {
    const image = stage.target(w, h), depth = stage.target(w, h, 'depth32float')
    const atmosphere = mist(image, depth, habitat, noise, repeat)
    return (encoder, output) => {
      paint(encoder, image, objects, depth)
      paint(encoder, output, [atmosphere])
    }
  }
}
export default compose
