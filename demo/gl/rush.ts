import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { shutter } from '../../examples/webgl-motion-blur.js'
import { resolve } from '../../examples/webgl-temporal-resolve.js'
import { flightPath } from '../../examples/webgl-view-depth.js'
import { circuit } from './circuit.js'
import { depthEncoding, perspective } from './perspective.js'
import { racer } from './racer.js'
import { shapes } from './shapes.js'
import { skyline } from './skyline.js'
import { source } from './source.js'

const historySeconds = 1 / 60
const camera = /* glsl */ `
  const vec2 planes = vec2(.88, 120.);
  float raceScale() { return min(1., 1.21 * size.x / size.y); }
  float focal() { return (.85 - .25 * dial.x) * raceScale(); }
  vec2 origin() { return vec2(.034 * look.x, .078 + .061 * dial.x + .05 * look.y); }
  const float pace = 18.;
`

const fragment = source(camera, shapes, skyNoiseGlsl, depthEncoding, skyline, circuit, racer, /* glsl */ `
  /** Center the pixel before adding subpixel jitter to preserve the narrow hull stripes. */
  vec2 samplePoint(vec2 jitter) {
    #ifdef GL_ES
      return (gl_FragCoord.xy + jitter - .5 * size) / size.y;
    #else
      return (fma(vec2(-.5), size, gl_FragCoord.xy) + jitter) / size.y;
    #endif
  }
  void main() {
    float meters = time * pace + 29. * travel + 6. * dial.w + 3.25;
    float bank = .089 * sin(.72 * time + travel * 3.1) + look.x * .103;
    vec2 jitter = vec2(sin(167. * time), cos(131. * time)) * .39;
    vec2 p = samplePoint(jitter);
    vec2 view = turn(bank) * (p - origin());
    vec4 scene = highway(view, focal(), 1.57 + .35 * dial.x, meters);
    vec2 offset = vec2(.055 * sin(.86 * time) + .06 * look.x, -.117 - .036 * dial.w);
    vec2 ship = turn(-bank * .81) * (p - offset) / raceScale();
    scene.rgb *= 1. - .85 * falloff((ship + vec2(.012,.13)) * vec2(3.9,16.));
    vec2 other = (view - vec2(-.137 - .024 * sin(time),-.072) * raceScale()) * 4.83 / raceScale();
    speeder(scene, turn(.19) * other, .57, 16.);
    speeder(scene, ship, dial.w, 42.);
    pixel = vec4(scene.rgb, depthOf(scene.a,planes));
  }
`)

const post = source('#define S3_DEPTH_ALPHA', camera, perspective, flightPath, shutter, resolve, /* glsl */ `
  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    mat4 lens = cameraLens(focal() * 2., planes, origin());
    mat4 stepBack = mat4(1.);
    stepBack[3][2] = -pace * ${historySeconds};
    float depth = s3DepthAt(source, uv);
    vec2 last = flightOrigin(uv, depth, inverse(lens), lens * stepBack);
    vec3 current = texture(source, uv).rgb;
    vec3 stable = stabilize(source, previous, uv, last, 1.);
    float jitter = fract(dot(gl_FragCoord.xy, vec2(.354,.417)));
    vec3 streak = speedBlur(source, uv, last, size, dial.y * (.77 + 1.22 * dial.w), jitter);
    float span = length((uv - last) * size);
    float strength = dial.y * smoothstep(.1, 4., span);
    vec3 color = mix(mix(current, stable, dial.z), streak, strength);
    color *= 1.17 - .86 * dot(uv - .5, uv - .5);
    pixel = vec4(color,1.);
  }
`)

export default { fragment, post, historySeconds }
