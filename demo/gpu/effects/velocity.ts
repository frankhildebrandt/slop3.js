import { resolve } from '../../../examples/webgpu-temporal-resolve.js'
import { meter } from '../../../examples/webgpu-auto-exposure.js'
import { shimmer } from '../../../examples/webgpu-heat-haze.js'
import { streaks } from '../../../examples/webgpu-motion-blur.js'
import type { Compose } from './stage.js'
import { camera } from './velocity/camera.js'
import { tunnel } from './velocity/tunnel.js'

const sources = /* wgsl */ `
  @group(0) @binding(1) var image: texture_2d<f32>;
  @group(0) @binding(2) var depth: texture_depth_2d;
  @group(0) @binding(3) var linear: sampler;
`

const temporal = [camera, sources, ...resolve, /* wgsl */ `
  @group(0) @binding(4) var history: texture_2d<f32>;
  @fragment fn fragment(@builtin(position) p: vec4f) -> @location(0) vec4f {
    let uv = p.xy / u.size;
    let z = textureLoad(depth,vec2i(p.xy),0);
    let fresh = textureLoad(image,vec2i(p.xy),0).rgb;
    let stable = accumulate(uv,image,history,linear,z,motion(),u.past.z<.5);
    return vec4f(mix(fresh,stable,u.knobs.x),1.);
  }
`].join('\n')

const exposure = [...meter, /* wgsl */ `
  @group(0) @binding(1) var image: texture_2d<f32>;
  @group(0) @binding(2) var previous: texture_2d<f32>;
  @fragment fn fragment() -> @location(0) f32 {
    return measure(image,previous,u.past.w,u.past.z<.5,u.radianceScale,min(2.,u.radianceScale));
  }
`].join('\n')

const lens = [camera, sources, ...shimmer, ...streaks, /* wgsl */ `
  @group(0) @binding(4) var exposure: texture_2d<f32>;
  @fragment fn fragment(@builtin(position) p: vec4f) -> @location(0) vec4f {
    let uv = p.xy / u.size;
    let z = textureLoad(depth,vec2i(p.xy),0);
    let strength = u.knobs.z * select(5., 13., u.focus == 3.);
    let shift = refractHeat(uv,image,linear,depth,u.time,strength,u.radianceScale);
    let blur = shutter(uv,shift,image,linear,z,motion(),u.knobs.w)*u.radianceScale;
    let gain = mix(1.,textureLoad(exposure,vec2i(0),0).x*min(2.,u.radianceScale),u.knobs.y);
    var corona = vec3f(0.);
    for (var i=0;i<14;i++) {
      let a=f32(i)*2.4;
      let offset = vec2f(cos(a),sin(a)) * (f32(i)+1.) * .0019;
      let color = textureSampleLevel(image,linear,shift+offset,0.).rgb*u.radianceScale;
      corona += max(color-.5,vec3f(0.));
    }
    let rgb = film((blur+corona*.037)*gain*.66);
    return finish(rgb,p.xy);
  }
`].join('\n')

/**
 * Alternate both histories without copies. Normalized targets store radiance up to 8
 * and exposure up to 2, leaving the thermal threshold and metering in linear units.
 */
const compose: Compose = async stage => {
  const [geometry, filter, meter, glass] = await Promise.all([
    stage.layer(camera+tunnel, { color: 'rgba16float', depth: 'write' }),
    stage.layer(temporal, { color: 'rgba16float' }),
    stage.layer(exposure, { color: 'r16float' }),
    stage.layer(lens),
  ])
  const objects = [geometry()]
  const packed = stage.normalizedColor ? 'rgb10a2unorm' : undefined
  const exposureFormat = packed ?? 'r16float'
  if (packed) stage.prepare = values => { values[7] = 8 }
  return (w, h) => {
    const raw = stage.target(w, h, packed), depth = stage.target(w, h, 'depth32float')
    const frames = [stage.target(w, h, packed), stage.target(w, h, packed)]
    const levels = [stage.target(1, 1, exposureFormat), stage.target(1, 1, exposureFormat)]
    const steps = frames.map((image, i) => ({
      resolve: [filter(raw, depth, stage.linear, frames[1-i])],
      meter: [meter(image, levels[1-i])],
      lens: [glass(image, depth, stage.linear, levels[i])],
    }))
    let index = 0
    return paint => {
      const step = steps[index]
      paint(raw, objects, depth)
      paint(frames[index], step.resolve)
      paint(levels[index], step.meter)
      paint('screen', step.lens)
      index = 1 - index
    }
  }
}
export default compose
