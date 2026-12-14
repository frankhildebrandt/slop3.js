import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { recolor } from '../../examples/webgl-color-remap.js'
import { markings } from '../../examples/webgl-face-markings.js'
import { shapes } from './shapes.js'
import { source } from './source.js'
import { maples } from './maples.js'
import { fox } from './fox.js'

const fragment = source(shapes, skyNoiseGlsl, recolor, markings, maples, fox, /* glsl */ `
  void main() {
    vec2 uv = (gl_FragCoord.xy - size*.5) / size.y;
    float scale = min(1., size.x / size.y * 1.28);
    vec2 center = vec2(.017 * sin(time*.72), .029 + .011*sin(1.44*time));
    vec2 p = (uv - center) / scale + look*.017;
    vec3 sky = grove(uv - look * .041);
    float roll = .055*sin(time*.85) + .18*(travel-.5);
    vec3 color = portrait(sky, turn(roll)*p/.316);
    color += dial.w * sparks(uv);
    color = maple(color, p-vec2(-.655,.165), .076, -.36 * time, 1.7);
    color = maple(color, p-vec2(.627,-.035), .063, .27 * time, 6.);
    color = maple(color, p-vec2(-.51,-.029), .124, -.72 + .11*sin(time), 4.);
    color = maple(color, p-vec2(.518,-.19), .157, .48 - .15*cos(time), 2.);
    color *= 1. - .39 * dot(uv,uv);
    pixel = vec4(color + (s3Hash(gl_FragCoord.xy)-.5)*.025, 1.);
  }
`)

export default { fragment }
