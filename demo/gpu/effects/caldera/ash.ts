import { sparks, sparkFragment } from '../../../../examples/webgpu-fire-particles.js'

export const ash = [...sparks, sparkFragment, /* wgsl */ `
  struct Particle {
    @builtin(position) position: vec4f,
    @location(0) uv: vec2f,
    @location(1) state: vec3f
  }
  @vertex fn mesh(@builtin(vertex_index) i: u32,@builtin(instance_index) id: u32) -> Particle {
    let key = vec2f(f32(id%57u), f32(id/57u));
    let seed = hash(key);
    let heading = 6.283 * hash(key+51.);
    let stats = cinder(seed, heading, u.time * .3);
    let life = stats[1].x;
    let size = 3.8 + 23.*hash(key+72.);
    let point = vec3f(0.,107., -36.) + stats[0] * size * vec3f(2.2,1.,2.2) + vec3f(7.,0.,0.)*life*life;
    let uv = corner(i);
    var clip = mountainClip(point);
    let scale = vec2f(.32,.75) * (.22 + seed) * stats[2].x * 2.74;
    clip = vec4f(clip.xy + uv*scale / gate(), clip.zw);
    return Particle(clip,uv,stats[1]);
  }
  @fragment fn fragment(in: Particle) -> @location(0) vec4f {
    let fire = fireColor(in.uv,in.state,vec3f(1.),u.knobs.w);
    return vec4f(fire.rgb*vec3f(3.,.59,.14),fire.a);
  }
`].join('\n')
