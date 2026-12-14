import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { swell } from '../../examples/webgl-ocean-waves.js'
import { mirror } from '../../examples/webgl-planar-reflection.js'
import { snell } from '../../examples/webgl-refraction-window.js'
import { mantaRay } from './manta-ray.js'
import { shapes } from './shapes.js'
import { source } from './source.js'

/** Paint the rocky reef seen in the underside of the water. */
const fragment = source(shapes, skyNoiseGlsl, /* glsl */ `
  void main() {
    vec2 p = (gl_FragCoord.xy - .5 * size) / size.y + look * .07;
    p.y += .08 * (travel - .5);
    float height = length(p * vec2(.91, 1.24));
    vec2 arc = p / max(height, .001);
    vec3 color = vec3(.001,.009,.038);
    for (int i = 0; i < 3; i++) {
      float layer = float(i);
      vec2 q = arc * 3.1 + height * 4.3 + 4.3 * layer;
      float field = s3CloudShape(q, 1.);
      float crown = height + .275 * (field - .5) - layer * .099;
      float sponge = s3Noise(q * vec2(17., 5.));
      float edge = .37 - crown - .038 * sponge;
      vec3 stone = mix(vec3(.007,.145,.19), vec3(.003,.019,.068), layer * .46);
      stone *= (.24 + sponge) * (.6 + s3Noise(q * 9.));
      stone += vec3(.02, .415, .33) * exp(-abs(edge) * 91.);
      color = mix(color, stone, ink(edge));
    }
    pixel = vec4(color, 1.);
  }
`)

const post = source(shapes, skyNoiseGlsl, snell, swell, mirror, mantaRay, /* glsl */ `
  vec3 shoal(vec3 color, vec2 p, float seed) {
    vec2 q = p * vec2(18., 35.) - vec2(.36 * time, 0.) + seed;
    float id = s3Hash(floor(q));
    vec2 f = fract(q) - .5 + (vec2(id, fract(id * 17.4)) - .5) * .48;
    f.y += .045 * sin(id * 34. + time * 2.1);
    float fish = length(f * vec2(.52, 1.)) - .063;
    fish = min(fish, max(abs(f.x + .147) - .035, abs(f.y) + f.x * .68 + .056));
    float shiver = pow(.5 + .5 * sin(id * 60. + time * 2.), 12.);
    float fade = smoothstep(.04, .27, id) * falloff(p * vec2(3.8, 11.));
    return mix(color, vec3(.002,.014,.05) + vec3(.18,.86,1.) * shiver,
      fade * ink(fish * .039));
  }

  float lightRays(vec2 r) {
    vec2 d = r / max(length(r), .001);
    vec2 phase = vec2(time * .16, -time * .21);
    float split = s3Noise(d * 13. + phase) + s3Noise(d * 48. - phase) * .58;
    return smoothstep(.32, 1.55, split) * exp(-length(r) * 3.);
  }

  vec3 surface(vec2 p) {
    float deep = dial.x;
    vec2 q = p - vec2(-.043, .17 - deep * .045) - look * .03;
    vec2 field = q * 34.;
    vec3 swell = surfaceSwell(field, time, .1 + dial.y * .78);
    vec2 ripple = vec2(s3Noise(field * vec2(1.5, 3.) + time * .26),
      s3Noise(field * vec2(1., 4.) - time * .42)) - .5;
    vec2 slope = swell.xy + (.04 + dial.y * .19) * ripple;
    vec3 ray = normalize(vec3(q.x, .33 - .083 * deep, q.y) + vec3(slope.x, .0, slope.y) * .22);
    vec4 sky = airView(ray, .12 + 2.65 * deep);
    vec3 deepBlue = vec3(.001,.009,.058);
    vec2 uv = gl_FragCoord.xy / size;
    vec3 reflected = reefMirror(source, uv, slope, ray.y, dial.y * .43);
    vec3 water = mix(deepBlue, reflected, dial.z);
    float rim = smoothstep(.46, .79, ray.y);
    water += vec3(.002,.24,.36) * rim;
    float glitter = s3Noise(field * 4. + time * .46);
    float cloud = s3CloudShape(sky.xz * 4. + vec2(.15 * time, 0.), 0.);
    vec3 air = mix(vec3(.009,.40,.66), vec3(.42,1.24,1.21), cloud * .76 + .3 * sky.y);
    water = mix(water, air, sky.w * (.74 + .24 * glitter));
    water += vec3(.26,.85,.65) * (1. - smoothstep(.0, .09, abs(sky.w - .44)));
    vec2 sun = q - vec2(-.057, .097);
    float light = falloff((sun + slope * .076) * 14.) * (3. + 6. * glitter);
    water += vec3(.45,1.,.8) * (light + .41 * falloff(sun * 4.5)) * sky.w;
    water += vec3(.15,.83,.91) * lightRays(sun) * (.68 + .55 * sky.w);
    return water * (1.14 - .45 * deep);
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - size * .5) / size.y;
    float wide = smoothstep(.65, 1.67, size.x / size.y);
    float t = travel - .5;
    vec3 color = surface(p);
    color = shoal(color, turn(-.31) * (p - vec2(.19 + .32 * wide, .08)), 7.);
    color = shoal(color, turn(.16) * (p - vec2(-.11 - .34 * wide, -.22)), 41.);
    float beat = time * 1.38 + t * 2.2;
    vec2 family = p - look * .062 - vec2(.07 * t + .041 * sin(time * .29), .035 * cos(time * .52));
    color = manta(color, family - vec2(.125 + wide * .36, .285), .15 + wide * .18, .92, beat + 3.5, .34);
    color = manta(color, family - vec2(-.204 - wide * .346, .224 - .081 * wide), .22 + wide * .22, .49, beat + 1.9, .21);
    float span = (.537 + wide * .39) * (1. + .19 * t);
    float swim = sin(beat - .5) * (.015 + .026 * dial.w);
    vec2 center = vec2(.016 + .052 * wide, .016 + .12 * t + swim);
    color = manta(color, family - center, span, .49 + .12 * t + .064 * sin(time * .47),
      beat + 2.5, .016);
    vec2 motes = p * 32. - vec2(.24, .65) * time;
    float seed = s3Hash(floor(motes));
    vec2 grit = fract(motes) - vec2(.12 + seed * .73, .24 + .58 * fract(seed * 36.));
    color += vec3(.29,.71,.85) * falloff(grit * 18.) * pow(seed, 6.);
    color *= 1. - .56 * smoothstep(.26, .72, length(gl_FragCoord.xy / size - .5));
    pixel = vec4(sqrt(1. - exp(-color * 1.65)) + (s3Hash(gl_FragCoord.xy) - .5) * .013, 1.);
  }
`)

export default { fragment, post }
