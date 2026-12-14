import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { tide } from '../../examples/webgl-ocean-grid.js'
import { snow } from '../../examples/webgl-weather-particles.js'
import { shapes } from './shapes.js'
import { ship } from './ship.js'
import { source } from './source.js'

const fragment = source(shapes, skyNoiseGlsl, tide, snow, ship, /* glsl */ `
  vec3 fjord(vec2 p) {
    vec2 moon = p - vec2(.347, .281);
    vec3 dusk = mix(vec3(.196,.576,.773), vec3(.069,.105,.297),dial.z);
    vec3 sky = mix(vec3(.973,.63,.559), dusk, smoothstep(-.153,.327,p.y));
    sky += vec3(.29,.465,.5)*falloff(4.*moon);
    sky = mix(sky,vec3(1.,.968,.801),ink(length(moon)-.098));
    float band = s3CloudShape(p*vec2(2.,8.)+time*.03,0.);
    sky = mix(sky,vec3(.54,.691,.841), .32*smoothstep(.5,.73,band));
    for (int i=0;i<3;i++) {
      float layer = float(i);
      float x = p.x + layer*.621 + travel*.031*layer;
      float mass = s3CloudShape(vec2(4.85*x,layer+1.2),0.);
      float shelf = s3Noise(vec2(26.*x,layer+3.));
      float cut = s3Noise(vec2(93.*x,layer+4.));
      float ledge = .038 + mass*.208 + .083*shelf + .038*cut - .092*layer;
      ledge += .14 * smoothstep(.29,.81,abs(p.x)) - .077;
      float crack = s3Noise(vec2(35.*x,17.*p.y+layer));
      float crease = s3Noise(vec2(32.*x-6.*p.y+crack*.52, layer+4.*p.y));
      vec3 blue = mix(vec3(.31,.719,.92),vec3(.044,.167,.44),.39*layer);
      vec3 ice = mix(blue,vec3(.75,.98,1.),.60*smoothstep(.34,.72,crease+.57*p.y+.13*cut));
      ice = mix(ice,vec3(.94,1.,1.),smoothstep(ledge-.028-.054*crack,ledge,p.y));
      ice = mix(ice,vec3(.045,.213,.439), .53*smoothstep(.063,.173,ledge-p.y));
      ice = mix(ice,vec3(.46,.691,.93),.35-.164*layer);
      sky = mix(sky,ice,(.51+.24*layer)*ink(p.y-ledge));
    }
    return sky;
  }

  float swell(vec2 cell, vec2 eye) {
    vec2 node = s3OceanGrid(cell * 480., cell, eye, vec2(0.), vec2(480.), 106.);
    float wave = sin(.94 * node.x + node.y * .54 - 1.6*time)
      + .6*sin(1.34*node.y - node.x*.34 + time*2.1);
    return waterVertex(cell, eye, wave).y;
  }

  vec3 sound(vec2 p, float x, float level) {
    float z = min(0., p.y - level);
    vec2 eye = vec2(travel*9.,0.);
    vec2 world = vec2(p.x, -.95) * (6. / (max(.0,-z) + .147));
    vec2 base = floor(world), f = fract(world);
    float a = mix(swell(base/106.,eye),swell((base+vec2(1,0))/106.,eye),f.x);
    float b = mix(swell((base+vec2(0,1))/106.,eye),swell((base+1.)/106.,eye),f.x);
    float chop = mix(a,b,f.y)*(.15+.85*dial.y);
    float ripple = s3Noise(p*vec2(38.,235.)+vec2(time,-2.*time));
    vec3 water = mix(vec3(.017,.062,.183),vec3(.065,.578,.76),clamp(.47+.3*chop+z,0.,1.));
    float wake = exp(-9.*abs(z+.051*chop-.003)) * exp(-1.4*abs(x));
    water = mix(water,vec3(.38,.957,1.),smoothstep(.44,1.32,ripple+.38*chop)*wake);
    float echo = x + .067*chop + .22*(ripple-.5);
    water += vec3(.83,.174,.048)*exp(-abs(echo)*5.)*exp(z*3.)*smoothstep(.2,.72,ripple+.29*chop);
    float shine = exp(-12.*abs(p.x - .34 + .061*chop));
    water += vec3(.81,.85,.61)*shine*smoothstep(.46,.82,ripple+.29*chop);
    float foam = abs(z+.018+.022*chop) + .16*max(0., abs(x-.12)-.24);
    water += vec3(.8,.937,.97)*(1.-smoothstep(.0,.041,foam))*ripple*1.9;
    return water;
  }

  float flakes(vec2 p, float layer) {
    vec3 seed = vec3(.18 + .25*layer,.67,.45*layer);
    vec2 motion = snowPosition(seed, vec3(0.), time).xy;
    vec2 grid = p * (23. - 6.*layer) - motion * vec2(2.,1.) - vec2(travel*layer, .0);
    vec2 cell = floor(grid);
    float h = s3Hash(cell + layer);
    vec2 local = fract(grid) - vec2(.2 + .6*h, .2+.6*s3Hash(cell-17.));
    float density = smoothstep(h-.08,h+.08,dial.x*.95);
    float radius = (.045+.095*h) * (1.+.32*layer);
    vec4 dotColor = s3PrecipitationShape(local / radius, vec2(h,time*1.5+h),1.,0.,0.,1.);
    return dotColor.a * density * (.55 + .21*layer) * smoothstep(.0,.07,dial.x);
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - .5 * size) / size.y;
    float scale = min(1., .98*size.x / size.y);
    vec3 sky = fjord(p - .03*look);
    float roll = .007 * sin(2.1*time) * dial.y;
    float level = -.115 + .007 * sin(14.*p.x + 2.1*time) * dial.y;
    vec2 center = vec2((-.211 + .31*travel) * scale, -.136 + roll + .012*sin(1.6*time));
    vec2 local = turn(.036 * dial.y * sin(time*2.1)) * ((p - center) / scale + .032*look);
    sky = vessel(sky, local, scale);
    if (p.y < level) sky = mix(sky,sound(p,local.x,level),smoothstep(.0,.009,level-p.y));
    float snow = flakes(p,0.) + flakes(p,1.) + flakes(p+.024*look,2.);
    sky = mix(sky, vec3(.94,.986,1.),min(1.,snow));
    pixel = vec4(sky * max(.63,1.-.22*dot(p,p)) + .029 * (s3Hash(gl_FragCoord.xy) - .5),1.);
  }
`)

export default { fragment }
