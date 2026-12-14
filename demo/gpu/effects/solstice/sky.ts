import { totality } from '../../../../examples/webgpu-solar-eclipse.js'
import { ice } from '../../../../examples/webgpu-sun-dogs.js'
import { ribbons } from '../../../../examples/webgpu-sky-veils.js'

export const sky = [...totality, ...ice, ...ribbons, /* wgsl */ `
  fn eclipseSky(p: vec2f, ray: vec3f) -> vec3f {
    let sun = vec3f(0., .255, 1.);
    let light = normalize(sun);
    let local = p - vec2f(.0, .255);
    let d = length(local);
    let q = local / max(.001, d);
    let cover = u.knobs.x;
    let phase = smoothstep(.01, .94, cover);
    let winds = skyCloud(q * 6. + vec2f(u.time * .043, d * 3.), 1.);
    let rays = skyNoise(q * 75. - d * 4.) * skyNoise(q * 29. + winds);
    let flare = (.26 + 1.5 * winds * winds + rays) * exp(-max(d - .12, 0.) * 12.);
    let twilightColor = twilight(ray.y, u.knobs.w);
    let falloff = pow(saturate(1. - ray.y * 1.68), 3.5);
    let zenith = mix(vec3f(.004,.021,.078), vec3f(.115,.019,.085), falloff);
    var sky = mix(zenith, twilightColor, falloff + .01);
    sky *= 1.45 - phase * .79;
    sky += vec3f(1., .44, .17) * (exp(-d * 5.) * (1.18 - phase) + flare * (.65 + phase * .56));
    let streaks = driftingVeils(ray, u.time, u.knobs.z);
    sky += streaks * vec3f(1., .59, .53) * .75;
    sky += vec3f(1., .78, .59) * iceRing(ray, light, u.knobs.y) * (.24 + .43 * winds);
    let stars = skyStars(p * 177., .978) + .45 * skyStars(p * 391., .974);
    sky += vec3f(1., .9, .79) * stars * smoothstep(.13, .55, ray.y) * phase;
    let dir = normalize(light + vec3f(local.x, local.y * light.z, -local.y * light.y) * .211);
    let color = eclipsedSun(sky, dir, light, cover);
    let glint = local - vec2f(-.119, .018);
    let sparkle = exp(-length(glint) * 60.) + .35 * exp(-abs(glint.y + glint.x * .12) * 835. - abs(glint.x) * 39.);
    return color + vec3f(1., .66, .26) * sparkle * 4. * sin(cover * 3.14159);
  }

  fn mesas(p: vec2f, z: f32, color: vec3f) -> vec3f {
    let x = (p.x + desertEye().x * z * .045) * (6.8 - z * 3.4) + z * 7.;
    let cell = floor(x);
    let id = hash(vec2f(cell, z));
    let bend = skyNoise(vec2f(p.y * 9., cell)) * .046;
    let s = fract(x) - .39 - .21 * id + bend;
    let h = (.026 + pow(id, 2.) * .32) * z * (.23 + .77 * smoothstep(.025, .23, abs(p.x))) + .032;
    let height = saturate(p.y / h);
    let knurl = skyNoise(vec2f(cell, floor(p.y * 117. + s * 2.))) * .032;
    let neck = .023 + id * .062 + .033 * sin(id * 26. + height * 7.8);
    let silhouette = neck + .23 * pow(1. - height, 3.) + knurl;
    let line = .006 + z * (.057 * skyNoise(vec2f(x * 1.7, z)) + .024 * skyNoise(vec2f(x * 16., z)));
    let top = h - abs(s) * .22 - .012 * skyNoise(vec2f(x * 96., z));
    let dist = max((abs(s - height * .037) - silhouette) * .2, p.y - top);
    let mask = 1. - smoothstep(-.001, .001, min(dist, p.y - line));
    let rim = smoothstep(.016, .09, -s * clamp(p.x * 8., -1., 1.)) * smoothstep(.012, .083, p.y)
      * (1. - smoothstep(.14, .3, abs(s)));
    let strata = .47 + .56 * skyNoise(vec2f(x * 6., p.y * 97.));
    let face = vec3f(.047, .014, .033) + vec3f(.37, .085, .023) * rim * strata;
    let aerial = mix(face, sandFog(p), .14 + (1. - z) * .73 + .32 * exp(-max(0., p.y) * 18.));
    return mix(color, mix(sandFog(p) * .39, aerial, smoothstep(-.06, .017, p.y)), mask);
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy) * desertGate() + vec2f(0., cameraPitch());
    let ray = normalize(vec3f(p, 1.));
    let glow = eclipseSky(p, ray);
    var color = mesas(p, .28, glow);
    color = mesas(p, .57, color);
    color = mesas(p, .92, color);
    return finish(film(color), pixel.xy);
  }
`].join('\n')
