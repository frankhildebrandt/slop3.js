import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { contact } from '../../examples/webgl-contact-shadows.js'
import { normals } from '../../examples/webgl-depth-normals.js'
import { bounce } from '../../examples/webgl-indirect-light.js'
import { shafts } from '../../examples/webgl-volumetric-light.js'
import { armillary } from './armillary.js'
import { cathedral } from './cathedral.js'
import { depthEncoding, perspective } from './perspective.js'
import { roseWindow, tracery } from './rose-window.js'
import { shapes } from './shapes.js'
import { source } from './source.js'

const optics = /* glsl */ `
  const vec2 windowCenter = vec2(0.,.228);
  const float windowRadius = .173;
  const float focal = .83;
  const float floorHeight = 1.42;
  const vec2 planes = vec2(1.95, 11.);
  float stageScale() { return min(1., size.x / size.y * 1.49) * (.91 + .135 * travel); }
  vec2 origin() { return vec2(.024 * look.x, .035 * look.y - .026); }
`

const fragment = source(optics, shapes, skyNoiseGlsl, depthEncoding, tracery, roseWindow, cathedral, armillary, /* glsl */ `
  void main() {
    vec2 p = ((gl_FragCoord.xy - .5 * size) / size.y - origin()) / stageScale();
    vec4 scene = p.y < -floorHeight * focal / 8. ? marbleFloor(p) : masonry(p);
    arcade(scene, p, .341,.028,6.67);
    arcade(scene, p - .009 * look, .493,.045,5.08);
    arcade(scene, p - .022 * look, .753,.08,3.22);
    instrument(scene, p - .013 * look);
    pixel = vec4(scene.rgb, depthOf(max(planes.x,scene.a),planes));
  }
`)

const windows = /* glsl */ `
  vec3 sunlight() { return normalize(vec3(-.04 + .655 * travel,.48 + .102 * dial.w,-1.)); }
  float glassLight(vec3 point) {
    vec3 sun = sunlight();
    vec2 crossAt = point.xy + sun.xy * (8. + point.z) / -sun.z;
    vec2 p = (crossAt * focal / 8. - windowCenter) / windowRadius;
    float r = length(p);
    if (r > 1.) return 0.;
    float clear = smoothstep(.003,.019,leading(p));
    vec2 axis = crossAt * focal / 8. - sun.xy * focal / -sun.z;
    float a = atan(axis.y,axis.x);
    float louver = .5 + .5 * cos(39. * a + 1.74 * sin(25. * a));
    float gap = smoothstep(.2,.89,louver) * (.63 + .37 * sin(143. * a));
    return (.24 + .76 * clear) * (.086 + .914 * gap) * (1. - smoothstep(.86,1.,r));
  }
  #define S3_VOLUME_VISIBILITY glassLight
`

const post = source('#define S3_DEPTH_ALPHA', optics, perspective, tracery, windows, normals, contact, bounce, shafts, /* glsl */ `
  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    mat4 lens = cameraLens(2. * focal * stageScale(), planes);
    lens[2].xy = -2. * origin() * vec2(size.y / size.x,1.);
    vec3 p = s3ViewPosition(uv, s3DepthAt(source,uv), inverse(lens));
    vec3 normal = stoneNormal(source,uv,p,inverse(lens));
    vec3 lamp = normalize(vec3(.79,.46,.39));
    float shine = max(0.,dot(lamp,normal));
    float shade = stoneShadow(source,p,normal,lamp,planes,lens,0.);
    vec2 jitter = vec2(s3ScreenNoise(gl_FragCoord.xy,0.),s3ScreenNoise(gl_FragCoord.yx,2.));
    vec3 color = reflectedLight(source,source,uv,p,normal,lens,jitter,3.32 * dial.z);
    color *= mix(1.,.54 + 1.27 * shine,dial.x);
    color *= mix(1.,shade,dial.y);
    float haze = sunDust(p,sunlight(),.14 * dial.w,jitter.x);
    color += vec3(44.,27.,10.3) * haze;
    vec2 screen = ((uv - .5) * vec2(size.x / size.y, 1.) - origin()) / stageScale();
    vec2 halo = (screen - windowCenter - vec2(.06,.028)) * 3.8;
    color += vec3(.36,.198,.078) * dial.w * exp(-dot(halo,halo));
    color += vec3(.019,.055,.11) * smoothstep(2.5,7.,-p.z);
    vec2 cell = (uv - .5) * vec2(size.x / size.y,1.) * 17. + vec2(.13,.28) * time;
    float fleck = s3ScreenNoise(floor(cell),1.);
    float mote = length(fract(cell) - .5 + .3 * vec2(fleck - .5, sin(77. * fleck + time)));
    color += vec3(1.,.78,.37) * exp(-mote * 28.) * step(.57,fleck) * (.38 + 27. * haze);
    color *= 1.12 - 1.43 * dot(uv - .5,uv - .5);
    color = 1.25 * color / (.89 + .78 * color);
    pixel = vec4(color,1.);
  }
`)

export default { fragment, post }
