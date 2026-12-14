import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { sparks } from '../../examples/webgl-fire-particles.js'
import { plume } from '../../examples/webgl-heat-haze.js'
import { starlight } from '../../examples/webgl-starfield.js'
import { flame } from '../../examples/webgl-torch-flame.js'
import { river } from './river.js'
import { shapes } from './shapes.js'
import { silk } from './silk.js'
import { source } from './source.js'

const shore = 'const float tide = -.186;'

const fragment = source(shore, shapes, starlight, river, flame, sparks, silk, /* glsl */ `
  vec3 distantLights(vec2 p, float rise) {
    vec3 glow = vec3(0.);
    for (int i = 0; i < 3; i++) {
      float layer = float(i);
      float w = .061 + .067 * layer;
      float x = p.x / w + layer * 1.37 + time * .062;
      float n = s3Hash(vec2(floor(x), layer + .38));
      float z = fract(n + .024 * time + rise * .47);
      float y = -.017 + .56 * z * z;
      vec2 q = vec2((fract(x) - .27 - .47 * n) * w, p.y - y);
      float h = .005 + layer * .004 * (.6 + n);
      float body = ink(box(turn(.17 * sin(x)) * q, vec2(h * .28, h * .512)) - .18 * h);
      float soft = falloff(q * .381 / h) * (1. - smoothstep(.29, .48, abs(q.x) / w));
      vec3 light = mix(vec3(1., .21, .067), vec3(1., .56, .15), n);
      glow += light * (body + soft * .35) * smoothstep(.0, .19, z) * (1. - smoothstep(.88, 1., z));
    }
    return glow * dial.x;
  }

  void main() {
    float wide = smoothstep(.68, 1.71, size.x / size.y);
    vec2 p = (gl_FragCoord.xy - size * .5) / size.y;
    vec2 moon = vec2(-.066 - .111 * wide, .255) + look * .016;
    float rise = (dial.w - .48) * .22 + (travel - .5) * .109;
    vec3 sky = hills(night(p, moon), p, tide);
    sky += distantLights(p, rise);
    sky = bridge(sky, vec2(p.x, p.y - tide));
    vec4 scene = vec4(sky, 0.);
    lantern(scene, p, vec2(.37 + .286 * wide, .309 + rise * .59), .089, .35);
    lantern(scene, p, vec2(-.286 - .371 * wide, .197 + rise * .96), .153, .98);
    lantern(scene, p, vec2(.026 + .257 * wide, .082 + rise * .61), .089, .03);
    lantern(scene, p, vec2(-.189 - .145 * wide, .06 + rise * .73), .161, .54);
    lantern(scene, p, vec2(.163 + .316 * wide, .163 + rise), .263, .114);
    pixel = scene;
  }
`)

const post = source(shore, skyNoiseGlsl, plume, /* glsl */ `
  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    float aspect = size.x / size.y;
    vec2 p = (uv - .5) * vec2(aspect, 1.);
    float depth = tide - p.y;
    float ripple = 0.;
    if (depth > 0.) {
      vec2 q = vec2(p.x, 1.) / (.55 + depth);
      float wave = s3Noise(q * vec2(12., 71.) - vec2(0., time * .52));
      ripple = s3Noise(q * vec2(68., 238.) + vec2(wave, time * .61));
      vec2 drift = vec2(wave - .5, ripple - .5) * (.023 + depth * .493);
      uv = vec2(uv.x + drift.x / aspect, .5 + tide + depth * 1.72 + drift.y);
    }
    float heat = texture(source, uv).a;
    vec2 offset = shimmer(uv, aspect, time, dial.z * heat) - uv;
    vec3 color = texture(source, uv + offset * 5.).rgb;
    if (depth > 0.) {
      color *= vec3(.81, .79, .96) * (.92 - depth * 1.7 + (ripple - .5) * .6);
      color += vec3(.183, .33, .52) * smoothstep(.72, .99, ripple);
    }
    color *= 1. - .43 * smoothstep(.274, .72, length(gl_FragCoord.xy / size - .5));
    pixel = vec4(color + (s3Hash(gl_FragCoord.xy) - .5) * .016, 1.);
  }
`)

export default { fragment, post }
