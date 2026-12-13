/** Shade the interpolated corners and data from weatherParticle using the same kind and time. */
export const weatherShapeWgsl = /* wgsl */ `
  fn weatherShape(point: vec2f, data: vec3f, seed: vec3f, kind: f32, time: f32, detail: f32,
      embers: f32, sand: f32, ambient: vec3f, glow: f32) -> vec4f {
    let radius = length(point);
    let flake = 1. - smoothstep(.22, 1., radius);
    let grain = time * mix(1.6, 4.7, seed.y) + seed.z * 38.;
    var mask = flake * .92;
    var color = vec3f(.68, .82, .91);
    if (kind == 0.) {
      mask = (1. - smoothstep(.13, 1., abs(point.x))) * (1. - smoothstep(.45, 1., abs(point.y))) * .46;
      if (detail > 0.) {
        let narrow = 1. - smoothstep(.07, .96, abs(point.x) * (1. + point.y * .54));
        let tail = smoothstep(-1., -.44, point.y) * (1. - smoothstep(.16, 1., point.y));
        let head = (point.y + .49) * 3.5;
        mask = narrow * (tail * .32 + exp(-head * head) * .48);
        color *= mix(.58, 1.06, seed.x);
      }
    } else if (kind == 1.) {
      color = vec3f(.91, .96, 1.);
      if (detail > 0.) {
        let lobes = cos((atan2(point.y, point.x) + grain) * 6.);
        let r = length(point * vec2f(1., mix(1., 1.8, abs(cos(grain)))));
        let crystal = 1. - smoothstep(.49 + lobes * .17, .78 + lobes * .15, r);
        mask = mix(flake, crystal, mix(.57, .84, detail - 1.)) * .92;
      }
    } else if (kind == 2. || kind == 3.) {
      color = mix(vec3f(.43, .27, .18), vec3f(.70, .47, .27), sand);
      if (kind == 3. || seed.z >= 1. - embers * .3) { color = mix(vec3f(1., .18, .04), vec3f(1., .62, .18), flake); }
    } else if (kind == 4.) {
      color = ambient * (1. + flake * glow * .85);
      mask = flake * .83 + (1. - smoothstep(.08, .87, radius)) * glow * .28;
    } else if (kind == 5.) {
      color = vec3f(.71, .83, .91);
      mask = flake * .88;
    } else if (kind == 6.) {
      let stone = vec2f(point.x, point.y * .6);
      mask = (1. - smoothstep(.55, 1., length(stone))) * (.55 + .45 * smoothstep(-1., .4, point.y));
      color = vec3f(.86, .92, 1.) * (.85 + .35 * (1. - smoothstep(0., .45, length(stone - vec2f(-.25, .3)))));
    } else if (kind == 7.) {
      mask = 1. - smoothstep(.72, 1., length(vec2f(point.x * (1.25 - point.y * .35), point.y)));
      color = mix(mix(vec3f(1., .52, .7), vec3f(1., .86, .92), seed.x), vec3f(1., .88, .5), step(.88, seed.y));
      color *= .82 + .18 * smoothstep(0., .3, abs(point.x)) + .12 * point.y;
    } else {
      let hue = select(seed.y, seed.x + time * .07 + data.y * .04, kind == 8.);
      let iridescent = .55 + .45 * cos(6.2832 * (hue + vec3f(0., .33, .67)));
      if (kind == 8.) {
        color = iridescent * 2.2;
        mask = (1. - smoothstep(.1, 1., abs(point.x))) * (1. - smoothstep(.35, 1., abs(point.y)));
      } else {
        color = mix(vec3f(1.), iridescent, .35) * (1.1 + data.z * 5.);
        let star = exp(-abs(point) * 9.) * (1. - abs(point.yx));
        mask = max(max(star.x, star.y), 1. - smoothstep(0., .3, radius)) * (.55 + data.z * .45);
      }
    }
    return vec4f(color, mask * data.x);
  }
`
