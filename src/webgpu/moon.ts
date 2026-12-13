export { skyNoiseWgsl } from './sky-noise.js'

/** Place a moon directly or opposite a sun. Phase is in radians, size is the projected disc radius. */
export const moonWgsl = /* wgsl */ `
  fn moonLight(ray: vec3f, moon: vec3f, size: f32, phase: f32, halo: f32, copper: f32, detail: f32) -> vec3f {
    let facing = dot(ray, moon);
    if (facing < .88 || moon.y <= 0.) { return vec3f(0.); }
    var light = vec3f(0.);
    if (halo > .01) {
      let radius = acos(clamp(facing, 0., 1.));
      let ring = exp(-abs(radius - .292) * 90.) + exp(-abs(radius - .323) * 27.) * .28;
      light += (vec3f(.22, .43, .73) * ring + vec3f(.25, .13, .085) * exp(-abs(radius - .278) * 118.)) * halo;
    }
    if (facing > .998 || size > .051) {
      let axis = select(vec3f(0., 0., 1.), vec3f(0., 1., 0.), abs(moon.y) < .99);
      let right = normalize(cross(axis, moon));
      let uv = vec2f(dot(ray, right), dot(ray, cross(moon, right))) / size;
      let radius = length(uv);
      let disk = 1. - smoothstep(.93, 1., radius);
      let sphere = vec3f(uv, sqrt(max(0., 1. - radius * radius)));
      let lit = smoothstep(-.045, .20, dot(sphere, vec3f(sin(phase), .06, -cos(phase))));
      var relief = mix(.48, 1., skyCloud(uv * 3. + vec2f(4.5), detail));
      if (detail > 0.) { relief *= .85 + skyCloud(uv * 12.2 - vec2f(6.5), detail) * .28; }
      light += mix(vec3f(.82, .91, 1.14), vec3f(1.46, .29, .075), copper) * disk * mix(.06 + lit * .94, 1., max(halo, copper)) * relief;
    }
    light += copper * vec3f(.22, .035, .014) * pow(facing, 85.);
    return light * smoothstep(.015, .16, moon.y);
  }

  fn lunarDisk(ray: vec3f, sun: vec3f, heading: vec2f, phase: f32, halo: f32, copper: f32, detail: f32) -> vec3f {
    let moon = normalize(-sun + vec3f(heading.x * .18, 0., heading.y * .12));
    return moonLight(ray, moon, mix(.027, .051, copper), phase, halo, copper, detail);
  }
`
