import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { cavityPaint } from '../../examples/webgl-cavity-paint.js'
import { strandSheen } from '../../examples/webgl-strand-sheen.js'
import { shapes } from './shapes.js'
import { source } from './source.js'
import { plumage } from './plumage.js'
import { perch } from './perch.js'
import { train } from './train.js'

const fragment = source(shapes, skyNoiseGlsl, cavityPaint, strandSheen, train, perch, plumage, /* glsl */ `
  vec3 garden(vec2 p, vec3 sun) {
    float ring = abs(length(p-vec2(0.,-.304))-.792);
    vec3 color = mix(vec3(.01,.013,.087),vec3(.045,.369,.278),.83*falloff((p-vec2(.41,.21))*1.72));
    vec2 q = p*vec2(8.,3.)+vec2(time*.031,0.);
    float haze = s3Noise(q);
    color *= .69+.61*haze;
    color += vec3(1.,.63,.19)*exp(-5.5*length(p-sun.xy*.77));
    color += vec3(1.,.74,.23)*(.49*ink(ring-.0015) + .13*exp(-55.*ring));
    vec2 cells = p*18.+vec2(.012*time,.19*time);
    vec2 tile = floor(cells);
    float seed = s3Hash(tile);
    float d = length(fract(cells)-vec2(.35+.25*sin(41.*seed),.36+.24*sin(seed*19.)));
    color += vec3(1.,.746,.216)*smoothstep(.69,.995,seed)*exp(-12.*d)*(.71+.28*sin(61.*seed+time));
    return color;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - size*.5) / size.y;
    float spread = smoothstep(.02,.71,dial.z);
    float fit = min(.98, size.x / size.y * mix(.91,.611,spread));
    float zoom = mix(min(.844, fit*.846),fit,travel);
    vec2 p = uv / zoom + look*.021;
    p.y -= .107*(1.-smoothstep(.59,.87,zoom));
    vec3 sun = normalize(vec3(1.93*dial.w-1.,.61,.84));
    vec3 color = garden(p-look*.024,sun);
    vec2 root = p + vec2(.01*sin(time+.3),.303);
    for (int i=0; i<5; i++) {
      color = plume(color,root,float(i),sun,1.);
      color = plume(color,root,float(i),sun,0.);
    }
    color = roost(color,p);
    float sway = smoothstep(-.44,.05,p.y);
    color = crown(color,p-sway*vec2(.016*sin(time*.81),.008*sin(time*1.5)));
    color *= 1. - .38*dot(uv,uv);
    pixel = vec4(color+(s3Hash(gl_FragCoord.xy)-.5)*.024,1.);
  }
`)

export default { fragment }
