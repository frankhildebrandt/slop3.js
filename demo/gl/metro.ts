import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { splashes } from '../../examples/webgl-rain-impacts.js'
import { tracing } from '../../examples/webgl-screen-reflections.js'
import { wetSurface } from '../../examples/webgl-wet-ground.js'
import { avenue } from './avenue.js'
import { shapes } from './shapes.js'
import { source } from './source.js'
import { tram } from './tram.js'

const camera = /* glsl */ `
  const float lens = .70;
  const float eye = .063;
  float track() { return mix(.094, .135, smoothstep(.65,1.55,size.x / size.y)); }
  float front() { return mix(.584,.263,dial.w) + .007 * sin(time * .93); }
  vec2 center() {
    return vec2(track() * 1.47 + .052 * (travel - .5), .021) + look * .06;
  }
  mat4 projection() {
    vec2 aspect = 2. * vec2(size.y / size.x, 1.);
    vec2 shift = -center() * aspect;
    return mat4(lens * aspect.x,0,0,0, 0,lens * aspect.y,0,0, shift,-1,-1, 0,0,0,0);
  }
  float roadDepth(vec2 p) {
    return eye * lens / max(.0001,-p.y);
  }
`

/** Keep all visible geometry inside one view unit so RGBA8 can store positive distance in alpha. */
const fragment = source(shapes, camera, skyNoiseGlsl, tram, avenue, /* glsl */ `
  void main() {
    vec2 p = (gl_FragCoord.xy - .5 * size) / size.y - center();
    vec4 scene = drawTram(city(p), p);
    float ground = roadDepth(p);
    if (ground < scene.a) scene = vec4(.008, .008, .023, ground);
    pixel = scene;
  }
`)

const post = source(shapes, camera, wetSurface, splashes,
  '#define S3_REFLECTION_MATRIX projection()', tracing, /* glsl */ `
  vec3 street(vec2 p, vec3 pos, float drops) {
    vec2 xz = pos.xz * 81.;
    vec3 wet = pavement(pos * 81., dial.x, -normalize(pos).y);
    vec2 lane = xz + vec2(track() * 81., 0.);
    float rail = abs(abs(lane.x) - 3.72);
    float steel = 1. - smoothstep(.035,.143,rail);
    float grout = min(abs(fract(lane.x * .46) - .5),abs(fract(lane.y) - .5));
    float slabs = smoothstep(.0,.052,grout) * (.65 + .35 * s3Hash(floor(lane * vec2(.46,1.))));
    float grain = s3Noise(xz * vec2(4.,8.));
    vec3 base = vec3(.023,.029,.062) * (.74 + slabs) * (.33 + grain);
    base *= smoothstep(.12,.33,rail);
    base += vec3(.22,.19,.24) * steel;
    float paint = 1. - smoothstep(.12,.19,abs(lane.x - 11.3));
    base += vec3(.63,.18,.025) * paint * step(.23,fract(lane.y * .19));
    vec3 road = base * wet.x;

    float noise = s3Hash(gl_FragCoord.xy);
    vec2 ripple = vec2(grain - .5,s3Noise(xz * 6. + 9.) - .5);
    float blur = mix(.022,.002,wet.z) * (1. - .83 * steel);
    vec3 ray = pos + vec3(ripple * blur,0.);
    vec4 trace = streetMirror(source, ray, noise * .19);
    float weight = min(.94, (.1 + wet.y + .42 * wet.z) * dial.x + .41 * steel);
    vec3 fallback = mix(vec3(.18,.008,.072),vec3(.02,.09,.21),smoothstep(-.2,.2,p.x));
    vec3 glow = mix(fallback,trace.rgb,trace.a * dial.z);
    road = mix(road,glow,weight);
    float path = -pos.z / front();
    float lights = exp(-abs(abs(pos.x + track() * path) - .051 * path) * 171.);
    road += vec3(.84,.3,.09) * lights * wet.y * grain;
    road += (vec3(.055,.099,.16) + glow * 1.7) * drops * dial.x;
    float contact = smoothstep(.67,1.,path) * (1. - smoothstep(6.,9.,abs(lane.x)));
    road *= 1. - .92 * contact;
    road += vec3(.41,.32,.5) * steel * (.19 + .81 * grain) * (1. - contact);
    return road;
  }

  float rain(vec2 p, float layer) {
    vec2 q = vec2(p.x - p.y * .139, p.y + time * (.93 + .41 * layer));
    vec2 scale = vec2(84.,9.) * (1. + layer);
    vec2 cell = q * scale;
    float seed = s3Hash(floor(cell));
    vec2 f = fract(cell) - vec2(.16 + .68 * seed,.5);
    float streak = falloff(f * vec2(9.,5.));
    return streak * step(1. - dial.y * .46, seed);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    vec2 p = (gl_FragCoord.xy - .5 * size) / size.y - center();
    vec4 scene = texture(source, uv);
    vec3 color = scene.rgb;
    float depth = roadDepth(p);
    vec3 pos = vec3(p / lens, -1.) * min(depth,1.);
    float drops = puddleRain(pos.xz * 36.,time,dial.y);
    if (depth < 1. && depth < scene.a + .002) color = street(p,pos,drops);
    vec2 beam = p + vec2(track(),0.) * lens / front();
    beam.x = abs(beam.x) - .051 * lens / front();
    color += vec3(.81,.34,.089) * (.42 * falloff(beam * 17.) + .51 * falloff(beam * vec2(5.,334.)));
    color += vec3(.16,.11,.22) * falloff((p + vec2(-.04,.031)) * vec2(5.8,14.));
    color += vec3(.25,.45,.62) * (rain(p,.0) + rain(p,.81) * .42) * .62;
    color *= 1. - .56 * smoothstep(.28,.72,length(uv - .5));
    pixel = vec4(sqrt(1. - exp(-1.6 * color)) + (s3Hash(gl_FragCoord.xy) - .5) * .017, 1.);
  }
`)

export default { fragment, post }
