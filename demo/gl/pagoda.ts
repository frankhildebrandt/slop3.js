import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { embers } from '../../examples/webgl-emissive-tiles.js'
import { lighting } from '../../examples/webgl-light-volume.js'
import { transition } from '../../examples/webgl-terrain-blend.js'
import { shapes } from './shapes.js'
import { shrine } from './shrine.js'
import { source } from './source.js'

const fragment = source(shapes, skyNoiseGlsl, embers, lighting, transition, shrine, /* glsl */ `
  vec3 nightfall(vec2 p, float scale) {
    vec3 sky = mix(vec3(1.,.256,.067),vec3(.165,.071,.327),smoothstep(-.14,.453,p.y));
    vec2 q = p - vec2(-.207*scale,.011+.323*dial.w);
    float moon = length(q);
    float storm = s3CloudShape(p*vec2(3.,19.)-vec2(.065*time,0.),1.);
    sky += vec3(1.,.406,.061) * exp(-5.*moon);
    sky = mix(sky,vec3(1.,.869,.489) + .065*storm,ink(moon-.166*scale));
    sky = mix(sky,vec3(.953,.375,.174),.61*smoothstep(.54,.72,storm));
    for (int i=0;i<4;i++) {
      float layer = float(i);
      float x = p.x - layer*.077*travel;
      float rock = s3CloudShape(vec2(x*(3.+layer)+layer*19.,.34*layer),0.);
      float ridge = .027 + (rock-.46)*.39 - layer*.075 + abs(x)*.13;
      vec3 indigo = mix(vec3(.522,.097,.22),vec3(.087,.056,.225),layer/3.);
      indigo += vec3(.427,.119,.057) * smoothstep(.0,.114,ridge-p.y);
      sky = mix(sky,indigo,.86*ink(p.y-ridge));
    }
    return sky;
  }

  vec3 garden(vec3 sky, vec2 p) {
    float x = abs(p.x);
    float coarse = s3Noise(vec2(7.*p.x,3.));
    float rise = -.165 + (x-.13)*.11 + (.018+.112*coarse)*smoothstep(.19,.73,x);
    float path = clamp((-p.y - .16)*3.32,0.,1.);
    float stairs = (.063 + .146*path) - x;
    float range = 78. + x*18. - 25.*path - 49.*dial.z;
    float cover = 1.-smoothstep(23.,64.,range);
    vec3 weights = terrainWeights(cover, range, 1.);
    float grain = s3TerrainGrain(gl_FragCoord.xy);
    float detail = grain > weights.z ? 1.-weights.y : .0;
    vec2 slab = p*vec2(29.,56.) + .63*coarse;
    slab.x += floor(slab.y)*.41;
    float block = s3Hash(floor(slab));
    float noise = s3Noise(p*vec2(73.,122.));
    float rock = s3Noise(p*vec2(24.,48.));
    rise += .031 * detail * (rock-.5);
    if (p.y > rise && !(stairs > 0. && p.y < -.153)) return sky;
    float stepIndex = log(1. + 3.5 * path) * 10.;
    float stepEdge = fract(stepIndex);
    vec3 stone = mix(vec3(.047,.034,.119),vec3(.235,.136,.325),rock+.24*noise);
    stone = mix(stone,vec3(.103,.061,.178),weights.x);
    vec3 cell = vec3(16. + 31.*p.x, 3. + 4.*rock, 6. + 16.*path);
    vec3 light = roomLight(volume,cell,.0,.28,vec3(0.)) * (.09 + 1.26*dial.y);
    stone += light * (.13+detail*.32*noise);
    stone += detail * (.077*(grain-.5)+.31*max(.0,rock-.58));
    float bevel = smoothstep(.68,.94,fract(slab.y));
    stone *= .68 + detail*(.39*block + .21*bevel);
    stone += light * (.48 * bevel + .65 * block) * detail * .62;
    if (stairs > -.021 && p.y < -.157) {
      float edge = smoothstep(.61,.68,stepEdge);
      stone = vec3(.077,.061,.143)+edge*vec3(.247,.154,.147);
      stone += (.09+.58*edge)*light;
      stone += .056*noise + .035*grain;
      stone *= .52+.48*step(.051,fract(14.*(p.x+floor(stepIndex)*.037)));
      if (stairs < 0.) stone = vec3(.49,.15,.11)+light*.65;
    }
    vec2 foot = vec2(x,-p.y);
    float base = falloff((foot-vec2(.25,.397))*vec2(10.,45.)) + falloff((foot-vec2(.147,.24))*vec2(17.,70.));
    return stone*(1.-.82*base);
  }

  vec3 cedar(vec3 sky,vec2 p, float scale) {
    vec2 q = p / scale;
    if (abs(q.x) > .129 || q.y < .0 || q.y > .4) return sky;
    float y = q.y / .4;
    float x = abs(q.x-.007*y*sin(15.*y));
    float needles = s3Noise(q*vec2(187.,232.));
    float branch = y*8.5 + x*7.4 + .24*needles;
    float fringe = fract(branch);
    float edge = .016 * needles * (1.-smoothstep(.72,.98,y));
    float crown = .106 * (1.-y)*(.55+.62*pow(1.-fringe,2.)) + edge;
    float d = min(x-.007*(1.-y), max(.063-q.y,x-crown));
    vec3 pine = vec3(.035,.036,.092)+vec3(.075,.042,.126)*fringe;
    return mix(sky,pine,ink(d*scale));
  }

  vec3 lamps(vec3 sky, vec2 p, vec2 at, float scale) {
    vec2 q = (vec2(abs(p.x),p.y) - at) / scale;
    vec3 inkBlue = vec3(.031,.023,.088);
    float pillar = box(q-vec2(0.,-.069),vec2(.009,.06));
    pillar = min(pillar,box(q-vec2(0.,-.112),vec2(.021,.011)));
    pillar = min(pillar,box(q-vec2(0.,.029),vec2(.035-.97*(q.y-.023),.01)));
    sky = mix(sky,inkBlue,ink(pillar*scale));
    float glass = box(q,vec2(.017,.021));
    vec3 glow = furnace((q+.024)*9.,time+at.x*12.,1.) * vec3(1.4,1.2,.66);
    sky = mix(sky,glow*(.08+dial.x),ink(glass*scale));
    sky += vec3(1.,.237,.025)*falloff(q*14.)*dial.y*.69;
    return sky;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - .5*size)/size.y;
    float scale = min(1.,size.x/size.y*1.1);
    vec3 sky = nightfall(uv - .034*look, scale);
    vec2 p = (uv - vec2(.043*scale,.0) + look * .06) / (.94+.11*travel);
    for(int i=0;i<8;i++){
      float b = float(i);
      float side = mod(b,2.)*2.-1.;
      float x = side*(.28+.042*b+.044*s3Hash(vec2(b,3.)));
      sky = cedar(sky,p-vec2(x,-.21), .52+.71*s3Hash(vec2(6.,b)));
    }
    sky = temple(sky, p+vec2(0.,.154));
    sky = garden(sky,p);
    sky = lamps(sky,p,vec2(.147,-.16),.69);
    sky = lamps(sky,p,vec2(.25,-.24),1.28);
    sky = cedar(sky,p-vec2(.514+.08*travel,-.556),1.92);
    sky = cedar(sky,p-vec2(-.58+.048*travel,-.579),1.76);
    vec2 drift = (p - vec2(.026,.047)*time)*vec2(29.,34.);
    float id = s3Hash(floor(drift));
    vec2 spark = fract(drift)-.5;
    float twinkle = .5+.5*sin(1.88*time + 58.*id);
    sky += vec3(1.,.58,.137) * falloff(spark*15.) * twinkle * step(.91,id) * dial.x;
    sky = sky * max(.51,1.-.50*dot(uv,uv))+.033*(s3Hash(gl_FragCoord.xy)-.5);
    pixel = vec4(sky,1.);
  }
`)

export default { fragment, volume: 'light' as const }
