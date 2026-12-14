import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { sunlight } from '../../examples/webgl-caustics.js'
import { chartDepth } from '../../examples/webgl-coast-depth.js'
import { foamBand } from '../../examples/webgl-shore-foam.js'
import { absorption } from '../../examples/webgl-water-absorption.js'
import { glitter } from '../../examples/webgl-water-glint.js'
import { atoll } from './atoll.js'
import { seaplane } from './seaplane.js'
import { shapes } from './shapes.js'
import { source } from './source.js'

const path = /* glsl */ `
  vec2 world(vec2 p) {
    float t = travel - .5;
    vec2 route = vec2(.49,.33) * t + vec2(.077,.061) * sin((time - 2.9) * .28);
    return turn(.08 * sin(time * .21)) * p + route + look * .089;
  }
`

const fragment = source(shapes, path, skyNoiseGlsl, atoll, /* glsl */ `
  void main() {
    vec2 p = (gl_FragCoord.xy - size * .5) / size.y;
    pixel = chart(world(p));
  }
`)

const post = source(shapes, path, skyNoiseGlsl, chartDepth, foamBand, absorption, glitter, sunlight, seaplane, /* glsl */ `
  vec3 lagoon(vec2 uv, vec2 p) {
    float depth = lagoonDepth(source, uv, 10. + dial.x * 11.);
    vec3 bottom = texture(source,uv).gba;
    vec2 flow = p * 10. + vec2(.051,-.031) * time;
    float field = s3CloudShape(flow * 2.,0.);
    vec2 ripple = vec2(s3Noise(p * 137. + time * .62), s3Noise(flow.yx * 28.)) - .5;
    vec3 normal = normalize(vec3(ripple.x * .46, 1., ripple.y * .38 + .059 * sin(p.y * 116. + time)));
    vec3 eye = normalize(vec3(-p.x, 1., -p.y));
    vec3 sun = normalize(vec3(.341, 1., .275));
    vec4 highlight = sunPath(normal, eye, sun, dial.w);
    float facing = clamp(dot(normal,eye),0.,1.);
    vec4 water = lagoonWater(depth * (.22 + 1.23 * dial.z),facing,highlight.a);
    vec3 caustic = poolLight(flow * 1.7, depth, time, .82);
    if (depth < .002) return bottom;
    vec3 bed = bottom * mix(vec3(1.),vec3(.18,.76,.84),smoothstep(0.,3.,depth));
    vec3 color = mix(bed + caustic,water.rgb,water.a);
    color *= vec3(.44,.86,1.22) * (.7 + .44 * field);
    color += vec3(.006,.09,.142) * (field + highlight.a);
    float wave = max(.0,depth + (field - .48) * .62);
    float edge = 1. - smoothstep(.1,.81,wave);
    vec2 drift = flow + .136 * vec2(field, s3Noise(flow * 2.14)) + ripple * .012;
    float breaker = surf(drift,time,wave,edge * .59);
    float patches = s3Noise(flow * vec2(2.4, 5.3) - time * .19);
    breaker *= .12 + 1.06 * smoothstep(.29, .6, patches);
    float lace = smoothstep(.54,.78,field + .16 * sin(wave * 9.7 - time * 1.4));
    float foam = breaker * 1.97 + edge * (.24 + lace) + .31 * lace * (1. - smoothstep(.2,1.8,depth));
    color = mix(color,vec3(1.24,1.3,1.37),min(1.,foam * dial.y));
    color += highlight.rgb * (.075 + 1.77 * pow(field,3.8));
    return color;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    vec2 screen = (gl_FragCoord.xy - size * .5) / size.y;
    vec2 p = world(screen);
    vec3 color = lagoon(uv,p);
    float wide = smoothstep(.64,1.56,size.x / size.y);
    float span = (.41 + .167 * wide) * (1. + .11 * (travel - .5));
    vec2 center = vec2(.013,-.006) + look * .035 + vec2(.23,.14) * (travel - .5);
    float bank = sin(time * .61 + travel * 4.);
    mat2 rotate = turn(.76 + .46 * (travel - .5) + bank * .15);
    vec2 shadow = rotate * (screen - center + vec2(.173,.16)) / span;
    color *= .23 + .77 * smoothstep(-.045,.043,shade(shadow));
    float cloud = s3CloudShape(p * 2.9 + vec2(time * .019, -.2), 1.);
    color *= 1. - .51 * smoothstep(.51,.71,cloud);
    vec2 local = rotate * (screen - center) / span;
    local.x *= 1. + .059 * bank * bank;
    color = airplane(color,local,span,bank);
    color += vec3(.72,.9,.98) * .26 * smoothstep(.63,.82,cloud);
    color *= 1. - .43 * smoothstep(.27,.74,length(uv - .5));
    pixel = vec4(sqrt(1. - exp(-color * 1.73)) + (s3Hash(gl_FragCoord.xy) - .5) * .018,1.);
  }
`)

export default { fragment, post }
