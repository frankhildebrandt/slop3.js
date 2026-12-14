import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { luminescence } from '../../examples/webgl-firefly-light.js'
import { dance } from '../../examples/webgl-firefly-motion.js'
import { mist } from '../../examples/webgl-ground-mist.js'
import { lilies } from './lilies.js'
import { petals } from './petals.js'
import { shapes } from './shapes.js'
import { source } from './source.js'

const fragment = source(skyNoiseGlsl, /* glsl */ `
  void main() {
    vec2 p = gl_FragCoord.xy / size;
    float band = .72*s3Noise(p*vec2(8.,33.))+.28*s3Noise(p*vec2(24.,68.));
    pixel = vec4(band,1.,s3Hash(floor(gl_FragCoord.xy)),1.);
  }
`)

const post = source(shapes, skyNoiseGlsl, mist, dance, luminescence, petals, lilies, /* glsl */ `
  vec3 insects(vec3 color, vec2 p, vec3 eye) {
    vec3 ground = vec3(p.x * 8., .0, -p.y * 21.);
    float onWater = 1.-smoothstep(.0,.048,p.y);
    float ripple = s3Noise(vec2(7.*p.x,169.*p.y+time*.74));
    float wave = .028*(ripple-.5);
    for(int i=0; i<5; ++i) {
      float phase = float(i);
      vec4 swarm = vec4((phase-2.)*1.96, .74, 2.1*sin(phase*4.66), 1.);
      float clock = time*(.34+1.22*dial.y)+phase*4.+dial.y*8.;
      swarm.x += .64*sin(.41*clock);
      color += vec3(.4,.95,.12)*glow(swarm,ground,eye,clock)*dial.z*.87*onWater;
      for (int j=0;j<6;++j) {
        vec3 seed = fract(vec3(.79,.345,.632)*(phase*6.+float(j)+1.2));
        vec4 bug = firefly(swarm,seed,clock,vec2(.0,1.),3.);
        vec2 pos = vec2(bug.x*.125, bug.y*.34-bug.z*.038);
        pos.y *= .5+seed.z*.64;
        vec2 d = p-pos;
        float width = .003 + .005*seed.z;
        float pool = falloff((p-pos*vec2(1.,-.38)+vec2(wave,0.))*vec2(94.,31.));
        float halo = .32*falloff(d*24.)+.6*falloff(d*68.);
        color += vec3(.78,1.53,.18)*(halo+.56*pool*smoothstep(.27,.77,ripple))*bug.w*dial.z;
        color += vec3(1.,1.,.57)*(1.-smoothstep(.65,1.4,length(d)/width))*(.41+1.67*bug.w);
      }
    }
    return color;
  }

  void main() {
    vec2 q = (gl_FragCoord.xy - size*.5) / size.y;
    float zoom = min(1.,size.x/size.y*1.25) * (.93 + .16*travel);
    vec2 p = q / zoom + vec2(0.,.109) + .037*look;
    vec2 moon = vec2(-.329,.438)+.024*look;
    vec3 eye = vec3(0.,1.55,6.);
    vec3 ground = vec3(19.*p.x, .98, -15.*p.y);
    vec2 drift = vec2(-14.+2.6*sin(.27*time),-17.);
    float haze = forestMist(source,source,eye,ground,drift,dial.x*2.4);
    float spread = .19+.78*dial.w+.056*sin(time);
    vec3 color = p.y > .035 ? riverside(p,moon) : lagoon(p,moon,spread);
    float layer = haze * falloff(vec2(0.,(p.y-.09)*4.7));
    color = mix(color,vec3(.13,.49,.56),layer * .8);
    color = blooming(color,p,spread);
    color = insects(color,p,eye);
    color *= 1. - .42*smoothstep(.24,1.,length(q));
    pixel = vec4(color+.012*(s3Hash(gl_FragCoord.xy)-.5),1.);
  }
`)

export default { fragment, post }
