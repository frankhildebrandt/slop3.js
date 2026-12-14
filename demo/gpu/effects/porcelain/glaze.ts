import { lacquer } from '../../../../examples/webgpu-color-remap.js'
import { ink } from '../../../../examples/webgpu-face-markings.js'
import { reflections } from '../../../../examples/webgpu-probe-gloss.js'

export const material = [...lacquer, ...ink, ...reflections, /* wgsl */ `
  @group(0) @binding(1) var cracks: texture_2d<f32>;
  @group(0) @binding(2) var studio: texture_cube<f32>;
  @group(0) @binding(3) var linear: sampler;
  @group(0) @binding(4) var<uniform> visible: vec4f;

  fn stroke(value: f32, width: f32) -> f32 {
    return 1. - smoothstep(width, width + .006, abs(value));
  }

  fn seamAt(cell: vec2i) -> f32 {
    let texel = textureLoad(cracks, cell, 0);
    let stage = round(texel.r * 255.);
    return texel.a * step(stage, visible.x) * (1. - .23 * texel.g);
  }

  fn goldSeam(p: vec3f) -> f32 {
    let s = p.xy * vec2f(.47,-.48) + vec2f(.533,.536) + .039 * p.z;
    let uv = s + .006 * sin(s.yx * 41.) + .002 * cos(s * 94.);
    let xy = uv * vec2f(textureDimensions(cracks)) - .5;
    let cell = vec2i(floor(xy));
    let weights = fract(xy);
    let a = mix(seamAt(cell), seamAt(cell + vec2i(1,0)), weights.x);
    let b = mix(seamAt(cell + vec2i(0,1)), seamAt(cell + vec2i(1)), weights.x);
    return smoothstep(.05,.69,mix(a,b,weights.y));
  }

  fn metallic(n: vec3f, v: vec3f, speck: f32) -> vec3f {
    let reflection = reflect(-v, n);
    let streak = sin(reflection.x * 8. + reflection.y * 9.) * .5 + .5;
    return mix(vec3f(.36,.105,.017),vec3f(2.2,1.22,.22), streak * .84 + speck * .16);
  }

  fn ceramic(p: vec3f, n: vec3f, v: vec3f) -> vec3f {
    let q = vec2f(abs(p.x), p.y);
    let gold = metallic(n, v, hash(floor(p.xy * 280.)));
    let red = vec3f(.815,.016,.011);
    let black = vec3f(.014,.003,.012);
    let rim = saturate(1. - dot(n, v));
    let paint = u.knobs.z;
    var coat = glaze(vec3f(.91,.821,.724), u.knobs.y);
    let eye = almond(q);
    if (p.z < .293 && eye < .017) { return black * .72; }
    let cheek = vec2f(p.x * 1.13, (p.y - .012) * 1.28);
    coat = paintFace(coat, cheek, paint);
    let arc = q.y - .187 - .56 * (q.x - .395) + 1.99 * (q.x - .395) * (q.x - .395);
    let brow = stroke(arc, .009 + .027 * smoothstep(.18,.4,q.x)) * smoothstep(.18,.34,q.x) * (1. - smoothstep(.62,.8,q.x));
    let lid = stroke(eye - .029,.029) + brow;
    coat = mix(coat, red, saturate(lid) * paint);
    coat = mix(coat, black, 1. - smoothstep(.003,.015,eye));
    let upper = smoothstep(.61, .696, q.y) * smoothstep(.33, .51, q.x);
    let inset = abs(q.x - .65 - .4 * (q.y - .74)) + .28 * (q.y - .64);
    let ear = upper * (1. - smoothstep(.135,.157,inset)) * smoothstep(.88,.96, q.x + q.y * .58);
    coat = mix(coat, red, ear * .92);
    let petal = q - vec2f(.121,.49);
    let leaf = turn(.69) * petal;
    let crest = smoothstep(.001,.034,q.x) * (1. - smoothstep(.02,.03, length(leaf * vec2f(1., .23))));
    coat = mix(coat, red, crest * paint);
    let lip = abs(q.y + .343 + .023 * sin(q.x * 24.));
    coat = mix(coat, black, stroke(lip,.006) * (1. - smoothstep(.134,.184,q.x)));
    let dots = length(fract(q * 19.) - .5);
    coat = mix(coat, vec3f(.23,.032,.021), (1. - smoothstep(.096,.142,dots)) * (1. - smoothstep(.039,.074,length(q - vec2f(.177,-.244)))));
    let nose = q.x + abs(q.y + .17) * 1.21 - (q.y + .17) * .52;
    coat = mix(coat, vec3f(.51,.009,.014), 1. - smoothstep(.089,.10,nose));
    let seam = goldSeam(p) * smoothstep(.011, .047, eye);
    let gilding = max(seam, max(stroke(eye - .066, .005) * paint, stroke(inset - .17,.006) * upper));
    let key = normalize(vec3f(-.67,.86,1.));
    let ndl = dot(n, key);
    let shadow = saturate(.35 + shape(p + key * .057) * 9.);
    let ambient = vec3f(.19,.12,.135) + (n.y + 1.) * vec3f(.064,.094,.128);
    let light = ambient + vec3f(1.,.86,.62) * max(0.,ndl) * shadow;
    var color = coat * light * (.51 + .49 * smoothstep(.0,.099,eye));
    let glint = enamel(v, n, u.knobs.w, studio, linear);
    color = mix(color, gold, gilding);
    let highlight = pow(saturate(dot(reflect(-v,n),normalize(vec3f(-.53,.64,.66)))), 119.);
    color += vec3f(1.14,1.09,.98) * highlight * u.knobs.w;
    color += glint * 14.4 + vec3f(1.,.21,.043) * rim * rim * .57;
    return color;
  }
`].join('\n')
