import { particles, petals } from '../../../../examples/webgpu-weather-particles.js'

export const sprites = [particles, ...petals, /* wgsl */ `
  @group(0) @binding(1) var habitat: texture_2d<f32>;
  struct Sprite {
    @builtin(position) position: vec4f,
    @location(0) point: vec2f,
    @location(1) data: vec3f,
    @location(2) seed: vec3f,
    @location(3) @interpolate(flat) mote: u32
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Sprite {
    let camera = meadowCamera();
    let key = vec2f(f32(id % 61u), f32(id / 61u));
    let seed = vec3f(hash(key + 6.), hash(key + 42.), hash(key + 80.));
    let st = corner(i);
    let mote = id < 640u;
    let clock = u.time * .57;
    let particle = weatherParticle(seed, st, id, camera[3].xyz, worldToView(camera),
      select(7., 4., mote), clock, select(u.knobs.z, u.knobs.y, mote), 1.,
      vec2f(.65, 0.), vec2f(clock * .6, 0.), vec2f(-20.), habitat,
      habitat, habitat, 2., vec4f(0.,0.,0., 4.2), true);
    return Sprite(projection() * vec4f(particle[0], 1.), st, particle[1], seed, u32(mote));
  }

  @fragment fn fragment(in: Sprite) -> @location(0) vec4f {
    if (in.mote == 0u) {
      let p = petal(in.point, in.data, in.seed, u.time * .57);
      return vec4f(p.rgb * vec3f(1.35,.55,.92), p.a);
    }
    let r = dot(in.point,in.point);
    let pulse = .52 + in.data.z * .7 + in.data.x;
    let light = exp(-r*5.)*.15 + exp(-r*36.)*.47 + exp(-r*300.) * 5.;
    return vec4f(vec3f(1.6, 1.13, .032) * pulse * light, in.data.x);
  }
`].join('\n')
