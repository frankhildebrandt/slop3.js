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
    let stats = cinder(seed, heading, u.time * .3 + hash(key+131.));
    let life = stats[1].x;
    let size = 5. + 33.*hash(key+72.);
    let spread = .66 + 2.85 * life;
    let plume = stats[0] * size * vec3f(spread,1.,spread);
    let point = vec3f(12.*life*life,107.,-36.) + plume;
    let uv = corner(i);
    var clip = mountainClip(point);
    let radius = (.32 + seed) * stats[2].x * select(1.43, 1.96, u.focus == 4.);
    let tangent = normalize(vec2f(.51 * cos(heading) + .41 * life, 1.));
    let offset = mat2x2f(vec2f(tangent.y,-tangent.x), tangent) * (uv * vec2f(.78,1.9));
    clip = vec4f(clip.xy + offset * radius / gate(), clip.zw);
    return Particle(clip,uv,stats[1]);
  }
  @fragment fn fragment(in: Particle) -> @location(0) vec4f {
    let fire = fireColor(in.uv,in.state,vec3f(1.),u.knobs.w);
    let heat = mix(vec3f(3.1,1.94,.72),vec3f(2.,.39,.12),in.state.x);
    return vec4f(fire.rgb * heat,fire.a);
  }
`].join('\n')
