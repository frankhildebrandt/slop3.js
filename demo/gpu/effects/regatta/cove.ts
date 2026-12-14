import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'

export const cove = [skyNoiseWgsl, /* wgsl */ `
  fn cliffs(p: vec2f, offset: f32, near: f32, color: vec3f) -> vec3f {
    let x = p.x + offset + nav.cameraX * .018 * near;
    let coast = skyCloud(vec2f(x * 5.4, offset), 1.);
    let ridge = .016 + .32 * smoothstep(.17, .8, abs(x)) * smoothstep(.18,.81,coast);
    let jagged = skyNoise(vec2f(x * 86., offset)) + skyNoise(vec2f(x * 283., offset)) * .4;
    let top = ridge * (.64 + near * .36) + jagged * .013;
    let wall = vec2f(x * 9. + p.y * 2.6, p.y * 5.);
    let rock = skyCloud(wall, 1.);
    let strata = skyNoise(p * vec2f(82., 367.) + rock * .4);
    let fine = skyCloud(p * 137. + offset, 0.);
    let fissure = smoothstep(.44,.61, rock + .12 * strata);
    let light = .14 + .91 * fissure;
    let leaf = mix(vec3f(.004,.037,.048), vec3f(.24,.42,.055), fine * fine * 1.3) * light;
    let base = mix(vec3f(.063,.081,.12), vec3f(.89,.58,.28), rock * (1. + .34 * strata)) * light;
    let canopy = smoothstep(.36,.53, fine + .6 * rock - .25) * smoothstep(-.02,.16,p.y);
    let vegetation = max(canopy, smoothstep(top - .044, top, p.y + (fine - .5) * .066));
    let island = mix(base, leaf, vegetation);
    let aerial = vec3f(.19,.5,.67) * (.62 + (.16 + fine * .08) * fissure);
    let haze = mix(aerial, island, near * (1. - .41 * exp(-max(0., p.y) * 32.)));
    let edge = 1. - smoothstep(top, top + .0018, p.y);
    return mix(color, haze, edge * smoothstep(.15, .26, abs(x)));
  }
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let ray = normalize((camera() * vec4f(viewRay(pixel.xy / u.size), 0.)).xyz);
    let p = ray.xy / max(.01, -ray.z);
    let clouds = skyCloud(p * vec2f(3.45, 7.55) - vec2f(u.time * .013,0.), 1.);
    let light = saturate(dot(ray, sun()));
    var sky = mix(vec3f(.51,1.06,1.48), vec3f(.005,.177,.57), smoothstep(.0,.34,p.y));
    let bank = (1. - smoothstep(.13, .48, p.y)) * .13;
    sky = mix(sky, vec3f(1.54,1.48,1.37) * (.66 + clouds), smoothstep(.62,.79,clouds + bank));
    sky += vec3f(1.,.79,.47) * (pow(light, 25.) * .65 + pow(light, 1400.) * 7.);
    sky = cliffs(p, .22, .025, sky);
    sky = cliffs(p, -.08, .98, sky);
    for (var i = 0; i < 5; i++) {
      let t = f32(i);
      let q = (p - vec2f(-.39 + .046 * t + .024 * sin(u.time * .75), .247 - .025 * abs(t - 2.) + .03 * sin(t * 2.))) * 51.;
      let wing = sqrt(abs(q.x)) * (.4 + .19 * sin(u.time * 2.8 + t)) - .56 * q.x * q.x;
      let bird = (1. - smoothstep(.01,.112,abs(q.y - wing))) * (1. - smoothstep(.3, .9, abs(q.x)));
      sky = mix(sky, vec3f(.008,.031,.064), bird);
    }
    return finish(film(sky), pixel.xy);
  }
`].join('\n')
