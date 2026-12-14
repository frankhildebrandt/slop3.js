import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { exposure } from '../../examples/webgl-auto-exposure.js'
import { focus } from '../../examples/webgl-autofocus.js'
import { aperture } from '../../examples/webgl-depth-of-field.js'
import { butterfly } from './butterfly.js'
import { garden } from './garden.js'
import { depthEncoding } from './perspective.js'
import { shapes } from './shapes.js'
import { source } from './source.js'

const camera = /* glsl */ `
  const vec2 planes = vec2(.88, 10.);
  float gardenScale() { return min(1., size.x / size.y * .86) * (.90 + .102 * travel); }
  vec2 perch() { return vec2(-.055, .009) + .012 * vec2(cos(time), sin(time * 1.27)); }
`

const fragment = source(shapes, skyNoiseGlsl, depthEncoding, camera, garden, butterfly, /* glsl */ `
  void main() {
    vec2 p = (gl_FragCoord.xy - .5 * size) / (size.y * gardenScale());
    vec4 scene = vec4(foliage(p * .86 + look * .065), 8.);
    flower(scene, p + vec2(.78, .193) + .03 * look, .31, 5., vec3(1.,.12,.22));
    flower(scene, p - vec2(.786, .188) + .03 * look, .128, 5.6, vec3(.93,.46,.09));
    vec2 q = p - perch() - look * .016;
    flower(scene, q - vec2(.334,-.26), .556, 2.85, vec3(1.,.145,.295));
    scene.rgb *= 1. - .6 * falloff((q + vec2(.045,.08)) * vec2(2.9,4.1));
    float wave = sin(time * 3.5 + 4.3 * travel);
    float flap = dial.w * (.76 + .57 * wave);
    morpho(scene, turn(.244 + .08 * (travel - .5)) * q, flap);
    flower(scene, p + vec2(.47,.604) - look * .06, .329, 1.44, vec3(.94,.06,.22));
    vec2 dust = p * 7. + vec2(.06 * time, -.19 * time);
    float seed = s3Hash(floor(dust));
    vec2 mote = fract(dust) - .5 + .35 * vec2(sin(seed * 44. + time), seed - .5);
    scene.rgb += vec3(1.,.82,.38) * pow(seed, 3.) * (falloff(mote * 37.) + .19 * falloff(mote * 11.));
    pixel = vec4(scene.rgb, depthOf(scene.a, planes));
  }
`)

const post = source('#define S3_DEPTH_ALPHA', '#define S3_FOCUS_LENS vec3(.022 * size.y * dial.y, 4., .8)',
  camera, focus, aperture, exposure, /* glsl */ `
  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    vec2 scale = gardenScale() * size.y / size;
    vec2 point = .5 + scale * (perch() + look * .016);
    float rear = flowerFocus(source, vec2(.52, .96), planes);
    float wings = flowerFocus(source, point, planes);
    float pollen = flowerFocus(source, point + scale * vec2(.374,-.26), planes);
    float focal = mix(rear, wings, smoothstep(.0,.4,dial.x));
    focal = mix(focal, pollen, smoothstep(.64,1.,dial.x));
    float grain = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
    vec3 color = macroLens(source, source, uv, planes, focal, grain);
    float gain = spotExposure(source, point, mix(.036, .345, dial.z), 1., .94);
    color *= gain * (1.1 - .99 * dot(uv - .5, uv - .5));
    vec2 sun = (uv - vec2(.79, .957)) * vec2(size.x / size.y, 1.);
    color += vec3(.28,.205,.116) * exp(-dot(sun,sun) * 6.);
    pixel = vec4(color + .018 * (grain - .5), 1.);
  }
`)

export default { fragment, post }
