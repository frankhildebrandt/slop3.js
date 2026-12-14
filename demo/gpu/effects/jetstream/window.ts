export const windowPane = /* wgsl */ `
  @group(0) @binding(1) var view: texture_2d<f32>;
  @group(0) @binding(2) var linear: sampler;

  fn shards(p: vec2f) -> vec3f {
    let broken = p + .037 * vec2f(skyNoise(p * 27.), skyNoise(p * 15. + 4.));
    let facet = mat2x2f(.5,-.866,.866,.5) * broken;
    let large = skyNoise(p * 6.);
    let veins = skyNoise(facet*vec2f(132.,11.)) + skyNoise(broken * vec2f(14.,118.));
    let branch = 1. - smoothstep(.0,.33,abs(veins - 1.));
    return vec3f(large, branch, skyNoise(facet * 427.));
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let uv = frag.xy / u.size;
    let aspect = u.size.x / u.size.y;
    let p = (uv - .5) * vec2f(aspect,1.);
    let jitter = vec2f(hash(frag.xy), hash(frag.yx+1.33));
    let grain = shards(p);
    let wet = wetGlass(uv,aspect,u.time,u.knobs.x);
    let frost = freeze(uv, max(1.,aspect), u.knobs.y, grain, jitter);
    let coord = frost.xy + wet.xy * .158;
    var color = fringe(view,linear,coord,u.knobs.z);
    let glint = pow(saturate(.51 + dot(wet.xy, vec2f(-2.08,-2.42))),6.) * wet.z;
    color = color * (1. - wet.z*.34) + vec3f(.9,.73,.59) * glint * .89;
    let ice = vec3f(.59,.74,.91) * (.28 + grain.y * .66 + .29 * grain.z);
    color = mix(color, ice, frost.z * .84);
    let rim = length((uv - .5) * vec2f(1.,.88));
    color *= .12 + .88 * (1. - smoothstep(.533,.695,rim));
    return vec4f(film(color),1.);
  }
`
