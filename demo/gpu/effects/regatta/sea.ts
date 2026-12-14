import { oceanPlane } from '../../../../examples/webgpu-ocean-grid.js'
import { shallows } from '../../../../examples/webgpu-coast-depth.js'
import { oceanWaves, whitecapsWgsl } from 'slop3.js/webgpu/ocean-waves'

export function chart() {
  const depths = new Uint8Array(128 * 128)
  for (let i = 0; i < depths.length; i++) {
    const x = (i % 128) * .5 - 32, z = Math.floor(i / 128) * .5 - 32
    const reef = Math.cos(x * .46 - z * .23 + .8 * Math.sin(x * .59 + z)) * .12
    const shore = Math.min(.96, Math.max(.04, .65 - .018 * (x + z) + reef))
    depths[i] = Math.round(shore * 255)
  }
  return depths
}

const { ripples, slope } = oceanWaves()

export const sea = [...new Set([...oceanPlane, ...shallows]), ripples, slope, whitecapsWgsl, /* wgsl */ `
  @group(0) @binding(2) var bathymetry: texture_2d<f32>;
  @group(0) @binding(3) var linear: sampler;
  struct Ocean { @builtin(position) clip: vec4f, @location(0) world: vec3f }

  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Ocean {
    let index = i / 6u;
    let xy = vec2f(f32(index % 98u), f32(index / 98u)) + corner(i) * .5 + .5;
    let local = vec3f(xy.x / 98. - .5, 0., xy.y / 98. - .5);
    let model = mat4x4f(vec4f(144.,0.,0.,0.),vec4f(0.,1.,0.,0.),vec4f(0.,0.,144.,0.),vec4f(0.,0.,0.,1.));
    let c = camera();
    let p = waveVertex(local, model, c[3].xyz, nav.wind, nav.phase, nav.shift, nav.swell, bathymetry, linear);
    return Ocean(projection() * worldToView(c) * vec4f(p, 1.), p);
  }

  fn boatLight(p: vec3f, v: vec3f, n: vec3f, b: Boat, color: vec3f) -> vec3f {
    let local = (p - b.position.xyz) / b.position.w;
    let q = rotate(-b.rotation.z) * local.xz;
    let d = length(q * vec2f(.36, 1.));
    let wake = abs(abs(q.y) - max(0., 2.6 - q.x) * .27);
    let foam = exp(-wake * 8.) * smoothstep(-12., -2., q.x) * (1. - smoothstep(2., 3., q.x));
    let dir = reflect(-v, n);
    let intercept = local + dir * clamp(-local.z / min(-.01, dir.z), 0., 14.);
    let sail = abs(intercept.x) + max(0., intercept.y) * .36;
    let fabric = (1. - smoothstep(1.82, 2.45, sail)) * step(0., local.z) * (1. - smoothstep(2., 12., local.z));
    let shade = 1. - smoothstep(0., 1.68, d);
    let c = mix(color, trim(b.rotation.w) * .6, fabric * .6) * (1. - shade * .87);
    return c + vec3f(.61, .93, 1.) * foam * saturate(.34 + 3.2 * n.x);
  }

  @fragment fn fragment(i: Ocean) -> @location(0) vec4f {
    let p = i.world;
    let v = normalize(camera()[3].xyz - p);
    let column = reef(p.xz, bathymetry, linear);
    let depth = mix(11., column * .63, u.knobs.z);
    let waves = waveSlope(p.xz, nav.wind, u.time, nav.wind, nav.phase, nav.shift,
      nav.swell, u.knobs.w * .65, 0., 1., 1.);
    let ripple = vec2f(sin(13.2 * p.x + 18.3 * p.z + u.time * 1.6), sin(12.9 * p.z - waves.z * 3.5 + u.time));
    let n = normalize(vec3f(-waves.x, 1., -waves.y) + vec3f(ripple.x, 0., ripple.y) * .036);
    let sky = saturate(dot(reflect(-v, n), sun()));
    let fresnel = pow(1. - saturate(dot(n, v)), 4.);
    var color = mix(vec3f(.02,.74,.68), vec3f(.001,.042,.146), smoothstep(0., 10., depth));
    color *= .78 + .44 * waves.z + dot(n.xz, vec2f(.7,.5));
    color = mix(color, vec3f(.41, .78, 1.), .62 * fresnel);
    for (var j = 0; j < 5; j++) { color = boatLight(p, v, n, nav.boats[j], color); }
    let lace = windCrests(p.xz, nav.wind, nav.shift, u.time, waves.z, depth, 1., .3, .7, 1.);
    color += vec3f(1.,.86,.56) * (pow(sky, 520.) * 6. + pow(sky, 78.) * .34);
    color += vec3f(.82,.98,1.) * lace * (.04 + .38 * hash(floor(p.xz * 95.)));
    let fog = smoothstep(20., 76., length(p));
    return finish(film(mix(color, vec3f(.32,.65,.81), fog)), i.clip.xy);
  }
`].join('\n')
