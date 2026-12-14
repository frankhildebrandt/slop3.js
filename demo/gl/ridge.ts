import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { powder } from '../../examples/webgl-ground-snow.js'
import { relief } from '../../examples/webgl-heightfield.js'
import { shadow } from '../../examples/webgl-terrain-shadows.js'
import { alpenglow } from './alpenglow.js'
import { glider } from './glider.js'
import { mountains } from './mountains.js'
import { shapes } from './shapes.js'
import { source } from './source.js'

const fragment = source(skyNoiseGlsl, mountains)

const post = source(shapes, skyNoiseGlsl, relief, shadow, powder, alpenglow, glider, /* glsl */ `
  void main() {
    vec2 p = (gl_FragCoord.xy - .5 * size) / size.y;
    float scale = min(1., size.x / size.y * .94);
    vec2 sun = vec2(-.375 * scale, .162 + .255*dial.y);
    vec3 scene = highlands(source,p,sun,dawn(p,sun));
    float bank = .25*sin(.85*time) + .59*(dial.w-.5);
    vec2 drift = vec2(.092+.124*sin(time*.39), .107+.035*cos(time*.73));
    vec2 center = drift * scale - .04*look + vec2(.09,-.071)*(travel-.5);
    float margin = max(.0,.47*size.x/size.y - .328*scale);
    center.x = clamp(center.x,-margin,margin);
    scene = paraglider(scene, p-vec2(-.32*scale,.025+.029*sin(time*.53)), .053*scale, -.26+.17*sin(time));
    scene = paraglider(scene, p-center, (.262+.064*travel)*scale, bank);
    scene += vec3(.91,.35,.142)*.17*falloff((p-sun)*3.1);
    scene *= max(.38,1. - .27*dot(p,p));
    pixel = vec4(scene + .024 * (s3Hash(gl_FragCoord.xy)-.5), 1.);
  }
`)

export default { fragment, post }
