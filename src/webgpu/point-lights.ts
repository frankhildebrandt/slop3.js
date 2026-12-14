import { checkIdentifier } from './identifier.js'

/** Read position/radius and color/coverage pairs followed by optional position/power vectors. */
export function pointLightsWgsl(name = 'lamps') {
  checkIdentifier(name)
  return /* wgsl */ `
  fn pointLights(world: vec3f, mapped: vec3f, count: i32, exponent: f32) -> vec4f {
    var light = vec3f(0.);
    var cover = 0.;
    for (var i = 0; i < count; i++) {
      let source = ${name}[i * 2];
      let offset = source.xyz - world;
      let squared = dot(offset, offset);
      if (squared < source.w * source.w) {
        let lamp = ${name}[i * 2 + 1];
        let distanceToLamp = max(sqrt(squared), .001);
        let fraction = distanceToLamp / source.w;
        let facing = max(dot(mapped, offset), 0.) / distanceToLamp;
        let cutoff = 1. - pow(fraction, 4.);
        let strength = cutoff * cutoff * facing / max(pow(distanceToLamp, exponent), .01);
        light += lamp.rgb * strength;
        cover = max(cover, (1. - smoothstep(.5, 1., fraction)) * lamp.w);
      }
    }
    return vec4f(light, cover);
  }

  fn proximityGlow(position: vec3f, start: i32, count: i32, reachSquared: f32) -> f32 {
    var power = 0.;
    for (var i = 0; i < count; i++) {
      let torch = ${name}[start + i];
      let delta = torch.xyz - position;
      let squared = dot(delta, delta);
      let edge = 1. - smoothstep(0., reachSquared, squared);
      power += edge * edge * torch.w / (squared * .16 + 1.);
    }
    return power;
  }
`
}
