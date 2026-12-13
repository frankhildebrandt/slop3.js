import { curtains } from '../../../examples/webgpu-aurora.js'
import { moon } from '../../../examples/webgpu-moon.js'
import { stars } from '../../../examples/webgpu-starfield.js'
import { waves } from '../../../examples/webgpu-ocean-waves.js'

const sky = [...new Set([...curtains, ...moon, ...stars])].join('\n')

const fragment = [sky, ...waves, /* wgsl */ `
  fn ridge(x: f32, level: f32) -> f32 {
    var h = 0.;
    var weight = .11;
    var q = x * 3.2 + 23. * level;
    for (var i = 0; i < 8; i++) {
      h += weight * abs(skyNoise(vec2f(q, level)) * 2. - 1.);
      weight *= .56;
      q = q * 2.07 + 4.39;
    }
    return h;
  }

  fn mountain(p: vec2f, back: vec3f, z: f32) -> vec3f {
    let x = p.x + z * .087 + (u.travel - .5) * z * .09;
    let height = ridge(x, z) * (1.2 - .23 * z) + .014 + .11 * smoothstep(.21, .88, abs(x - .15)) - z * .04;
    let cliff = height - p.y;
    if (cliff < 0.) { return back; }
    let face = vec2f(x - cliff * .37, p.y) * vec2f(18., 9.);
    let shear = skyCloud(face, 1.);
    let stone = skyCloud(face * 3.1 + .62 * shear, 0.);
    let cracks = skyNoise(face * vec2f(13., 6.) + 3. * shear);
    let snow = smoothstep(.44, .64, .53 * shear + .49 * stone + .13 * cracks + height * 1.3 - cliff * 5. - .18);
    let ice = mix(vec3f(.06, .14, .24), vec3f(.54, .79, .96), stone);
    let shade = vec3f(.02, .05, .12) * (1.6 - .44 * z) + ice * snow * (.52 - z * .14);
    return shade + vec3f(.1, .28, .38) * exp(-p.y * 22.) * (1. - .39 * z);
  }

  fn treeline(p: vec2f, color: vec3f) -> vec3f {
    let x = p.x + .06 * u.travel;
    let bank = .004 + skyNoise(vec2f(x * 6., 15.)) * .045 + .06 * smoothstep(.39, .94, abs(x));
    let tree = vec2f(x, p.y - bank) * 180.;
    let height = skyHash(vec2f(floor(tree.x), 3.6)) * 2.4 + 1.;
    let spruce = (1. - abs(fract(tree.x) - .5) * 2.) * height;
    let mist = vec3f(.002, .012, .028) + vec3f(.012, .027, .05) * skyNoise(p * 28.);
    return mix(color, mist, 1. - smoothstep(spruce, spruce + .26, tree.y));
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let st = screen(frag.xy);
    let aspect = u.size.x / u.size.y;
    let horizon = .19 - .038 * u.look.y + .06 * (u.travel - .5);
    let pan = (u.travel - .5) * .18 + u.look.x * .05;
    let p = vec2f(st.x + pan, st.y + horizon);
    let lake = p.y < 0.;
    let surface = vec2f(p.x, 1.) * 3.5 / max(.002, -p.y);
    let rough = u.knobs.w;
    let wave = oceanSurface(surface * vec2f(.52, 1.), u.time, rough * .36, rough * .25);
    let distort = wave.xz * (.02 + .48 * rough) * smoothstep(.0, .14, -p.y);
    let q = vec2f(p.x, abs(p.y)) + distort;
    let direction = normalize(vec3f(q.x * 1.38, max(0., q.y) * 1.09, 1.));
    let centre = vec2f(.28 * min(aspect, 1.55), .439 + .073 * (u.travel - .5));
    let light = normalize(vec3f(centre, 1.));
    let separation = length(q - centre);
    let violet = u.knobs.x;
    let bright = u.knobs.y;
    let twinkle = .84 + .16 * sin(u.time * 2. + floor(q.x * 340.));
    let nebula = nightSky(direction, u.time);
    let tint = mix(vec3f(.1, .46, .71), vec3f(.52, .22, .68), violet);
    var skyColor = vec3f(.011, .026, .108) + tint * exp(-q.y * 4.8);
    skyColor += nebula * bright * bright * 5.8 * twinkle;
    let lights = polarLight(direction, u.time, violet);
    skyColor += lights * vec3f(1.62, 2.7, 2.92) * (1.12 - .48 * bright) * select(1., .29, u.focus == 2.);
    skyColor += tint * .36 * exp(-separation * 4.) + vec3f(.2, .46, .62) * exp(-separation * 14.);
    let size = select(.081, .133, u.focus == 3.);
    let offset = q - centre;
    let local = normalize(vec3f(offset.x, .8 * offset.y + .6, .8 - .6 * offset.y));
    let nightMoon = moonDisc(local, vec3f(0., .6, .8), size, u.knobs.z * 6.283185);
    skyColor *= smoothstep(size * .94, size, separation) * .92 + .08;
    skyColor += nightMoon * 1.67;
    skyColor = 1. - exp(-skyColor * 1.36);
    var color = mountain(q, skyColor, 0.);
    color = mountain(q, color, 1.);
    color = mountain(q, color, 2.);
    color = treeline(q, color);
    if (lake) {
      let glitter = pow(max(0., dot(reflect(normalize(vec3f(p, 1.)), wave.xyz), light)), 155.);
      color = color * vec3f(.56, .79, .91) + vec3f(.01, .03, .056) + .49 * glitter;
    }
    return finish(color, frag.xy);
  }
`].join('\n')

export default { fragment }
