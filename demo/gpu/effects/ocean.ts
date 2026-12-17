import { sea as waveSource, waves } from '../../../examples/webgpu-ocean-waves.js'
import { optics } from '../../../examples/webgpu-sky-optics.js'
import { sunlight } from '../../../examples/webgpu-sun-shafts.js'
import { clouds, cloudVolume } from '../../../examples/webgpu-volumetric-clouds.js'
import { sampleTexture } from './common.js'

const camera = /* wgsl */ `
  fn horizon() -> f32 {
    let pitch = select(.108, -.082, u.focus == 1.);
    return select(pitch, .23, u.focus == 2.) + .07 * (u.travel - .5) - .048 * u.look.y;
  }
  fn world(v: vec3f) -> vec3f {
    let yaw = u.knobs.z * 3.14159;
    let p = mat2x2f(cos(yaw), sin(yaw), -sin(yaw), cos(yaw)) * v.xz;
    return vec3f(p.x, v.y, p.y);
  }
  fn sunDirection() -> vec3f {
    let heading = mix(.29 * min(1.5, u.size.x / u.size.y), 3.14159, u.knobs.z)
      + u.look.x * .16 + (u.travel - .5) * .26;
    return normalize(vec3f(sin(heading), .164 + .07 * (u.travel - .5), cos(heading)));
  }
`

const fragment = [camera, ...waves, ...optics, ...clouds, /* wgsl */ `
  @group(0) @binding(1) var field: texture_3d<f32>;
  @group(0) @binding(2) var linear: sampler;
  struct Layer { @location(0) color: vec4f, @builtin(frag_depth) depth: f32 }

  fn daylight(ray: vec3f, sun: vec3f) -> vec3f {
    let facing = saturate(dot(ray, sun));
    let sunset = pow(facing, 5.);
    let low = mix(vec3f(.39, .64, .92), vec3f(2.3, .61, .15), sunset);
    let high = mix(vec3f(.006, .044, .14), vec3f(.12, .068, .16), sunset);
    return mix(high, low, exp(-abs(ray.y) * 5.2)) + vec3f(2.1, .92, .21) * pow(facing, 44.);
  }

  fn sea(ray: vec3f, sun: vec3f) -> vec3f {
    let swell = u.knobs.x;
    let distance = (3.7 + u.travel * 2.) / max(-ray.y, .0001);
    let p = ray.xz * distance * 1.47 + vec2f(u.look.x, -u.travel * 3.4);
    let wave = oceanSurface(p, u.time, .076 + swell * .78, swell);
    let gust = waveSlope(p * 4.1, vec2f(.04, -.05), u.time, vec2f(.8, .6), vec2f(u.time),
      vec2f(0.), .15, swell * .58, 0., 1., .62);
    let normal = normalize(wave.xyz + vec3f(gust.x, 0., gust.y) * (.52 + swell));
    let reflected = reflect(ray, normal);
    let slope = saturate(dot(-ray, normal));
    let fresnel = .067 + .82 * pow(1. - slope, 4.);
    let angle = length(reflected - sun);
    let glint = exp(-angle * angle * 530.) * 6.5 + .63 * exp(-angle * 8.);
    let depth = mix(vec3f(.002, .008, .026), vec3f(.004, .15, .19), saturate(normal.z * 2.5 + .19));
    var color = depth + daylight(reflected, sun) * fresnel * vec3f(.34, .51, .73);
    color += vec3f(1., .46, .1) * glint * (1.4 - .95 * u.knobs.y);
    color += vec3f(.84, .8, .64) * wave.w * .86;
    let mist = smoothstep(.0, .055, -ray.y);
    return mix(daylight(ray, sun) * .28, color, mist);
  }

  fn distantShore(x: f32) -> f32 {
    let h = .54 * sin(x * 26. + .41 * sin(x * 65.)) + .26 * sin(x * 53.) + .14 * sin(x * 134.) + .06 * sin(x * 470.);
    return .037 * (.89 + h) * smoothstep(.26, .82, abs(x - .12));
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> Layer {
    let st = screen(frag.xy) + vec2f(0., horizon());
    let ray = normalize(vec3f(st * 1.45, 1.));
    let sun = sunDirection();
    let direction = world(ray);
    if (ray.y < 0.) { return Layer(vec4f(sea(direction, world(sun)), 1.), .45); }
    let shoreline = distantShore(direction.x * .67 + u.look.x * .04 + u.travel * .14);
    if (st.y < shoreline) {
      return Layer(vec4f(mix(vec3f(.23, .14, .14), vec3f(.035, .022, .046), smoothstep(0., .045, st.y)), 1.), .6);
    }
    let cover = u.knobs.y;
    let cloud = cloudLayer(direction, frag.xy, world(sun), u.time, cover, field, linear);
    let delta = length(ray - sun);
    let glare = vec3f(1., .66, .33) * (16. * (1. - smoothstep(.027, .03, delta)) + 3.9 * exp(-delta * 19.));
    let sky = daylight(ray, sun) + glare;
    let edge = .36 + .64 * cloud.a;
    let lining = vec3f(2.35, .78, .19) * (1. - edge) * exp(-delta * 2.8);
    let shadow = vec3f(.025, .017, .049);
    let grain = textureSampleLevel(field, linear, vec3f(direction.xz / max(.047, ray.y) * .15 - u.time * .003, .5), 0.).r;
    var color = mix(sky, mix(shadow, cloud.rgb * cloud.rgb * vec3f(1.14, .72, .73) * (.54 + .68 * grain), .85) + lining, cloud.a);
    color += iceAndRain(ray, sun) * mix(1.14, .14, cloud.a);
    let towardRainbow = smoothstep(.16, .83, -sun.z);
    let band = (ray.x + sun.x) / max(.05, ray.y + sun.y);
    let gaps = textureSampleLevel(field, linear, vec3f(.11 * band + .003 * u.time, .27, .61), 0.).r;
    let shafts = (1. - .89 * cloud.a) * (.04 + .23 * smoothstep(.39, .73, gaps));
    color += vec3f(1., .68, .47) * (shafts * u.knobs.w * towardRainbow);
    return Layer(vec4f(color, 1.), select(1., .86, cloud.a > .62));
  }
`].join('\n')

const post = [camera, waveSource.phases, ...sunlight, /* wgsl */ `
  fn yacht(p: vec2f) -> f32 {
    let phase = u.time * vec2f(1.26, 1.63);
    let heading = seaHeading(vec2f(-12., 38.), vec2f(.6, -.8), vec2f(0.));
    let wave = .045 * u.knobs.x * seaCrest(seaPhases(heading, phase), vec2f(1.));
    let q = p + vec2f(p.y, -p.x) * (.07 + wave) + vec2f(0., wave * .3);
    let x = q.x;
    let y = q.y;
    let aa = 4. / u.size.y;
    let mast = max(abs(x) - .006, abs(y - .5) - .52);
    let hull = max(abs(x + .03) - .31, max(-.02 - y + .33 * x * x, y - .046 - .29 * x * x));
    let main = max(max(x + .022, -x - .31 + .33 * y), max(y - .94, .11 - y - x * .25));
    let jib = max(max(.042 - x, x - .25 + .28 * y), max(y - .79, .13 - y - x * .29));
    let line = max(abs(x - .29 + y * .32) - .002, abs(y - .49) - .42);
    return 1. - smoothstep(-aa, aa, min(min(main, jib), min(line, min(mast, hull))));
  }
  @group(0) @binding(1) var color: texture_2d<f32>;
  @group(0) @binding(2) var depth: texture_depth_2d;

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let sun = sunDirection();
    let scale = vec2f(u.size.y / u.size.x, -1.);
    let uv = .5 + (sun.xy / (1.45 * max(sun.z, .001)) - vec2f(0., horizon())) * scale;
    let power = u.knobs.w * 2.1 * smoothstep(.3, .8, sun.z);
    let rays = scatter(color, depth, frag.xy / u.size, uv, power);
    let scene = textureLoad(color, vec2i(frag.xy), 0).rgb;
    let st = screen(frag.xy) + vec2f(0., horizon());
    let heading = smoothstep(0.,1.,u.knobs.z);
    let offset = mix(.173,-.156,heading)*min(1.65,u.size.x/u.size.y)+.032*sin(u.time*.12)-.05*u.look.x;
    let p = vec2f(st.x + offset, st.y + .049) * (6.5 - u.travel * 1.4);
    let boat = yacht(p);
    let shadow = yacht(vec2f(p.x + .13 * sin(p.y * 57. + u.time), -p.y * 1.6)) * .35;
    let canvas = smoothstep(.108,.151,p.y)*smoothstep(.007,.026,abs(p.x));
    let stripe = smoothstep(.008,.015,abs(p.y-.406-.284*p.x));
    let bright = vec3f(1.138,.719,.331)*(.436+.34*stripe+.21*cos(p.x*19.));
    let sail = mix(vec3f(.046,.025,.052),bright,canvas*(.236+.764*heading));
    let color = mix(film(scene * .84 + rays),sail,max(boat,shadow));
    return finish(color, frag.xy);
  }
`].join('\n')

function texture() {
  return sampleTexture(cloudVolume(47), 64, true)
}

export default { fragment, post, texture }
