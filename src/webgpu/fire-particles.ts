/** Return a seeded offset, lifetime data and sprite size for flame, smoke, embers and drifting motes. */
export const fireMotionWgsl = /* wgsl */ `
  fn fireMotion(shape: vec4f, time: f32) -> mat3x3f {
    let seed = shape.x;
    let smoke = shape.z == 1.;
    let ember = shape.z == 2.;
    let scale = select(1., .37, shape.w > 1.5);
    let heading = vec2f(cos(shape.y), sin(shape.y));
    var life = fract(time * select(.92 + seed * .46, .36, smoke) + seed);
    let radius = mix(.49, .28, min(1., shape.w)) * (1. - life * .72);
    var sway = heading * radius + select(select(0., life * .39, ember), life * life, smoke) * vec2f(.53, .34);
    sway.x += life * sin(time * 2.8 + seed * 12.) * .13;
    var lift = life * select(select(.97, 1.91, ember), 2.43, smoke);
    var size = select((.54 + seed * .21) * (1. - .64 * life), .48 + .98 * life, smoke);
    if (ember) {
      size = .055;
    } else if (shape.z == 3.) {
      life = fract(time * (.24 + seed * .14) + seed);
      let angle = shape.y + life * 1.7;
      sway = vec2f(cos(angle), sin(angle)) * (.18 + life * .85);
      lift = .17 + life * 1.65;
      size = .045 + seed * .045;
    } else if (shape.z == 4.) {
      life = fract(time * (.25 + seed * .1) + seed);
      sway = heading * (.08 + life * (.5 + seed * .44));
      lift = .12 + life * (1.45 + seed * .32);
      size = .35 + life * .94;
    } else if (shape.z == 5.) {
      life = fract(time * .43 + seed);
      sway = heading * (.19 + life * 4.4) + vec2f(-heading.y, heading.x) * (seed - .5) * (.25 + life * .49);
      lift = .12 + sin(life * 3.14159) * (.24 + seed * .28);
      size = .12 + seed * .12;
    }
    return mat3x3f(vec3f(sway.x, lift, sway.y) * scale, vec3f(life, seed, shape.z), vec3f(size * scale));
  }
`

/** Shade a soft sprite, discarding the outer corners. Use only in the fragment stage. */
export const fireColorWgsl = /* wgsl */ `
  fn fireColor(corner: vec2f, state: vec3f, tint: vec3f, transmission: f32) -> vec4f {
    let life = state.x;
    let seed = state.y;
    let kind = state.z;
    let edge = 1. - smoothstep(.04, 1., length(corner * vec2f(1.28, 1.)));
    if (edge <= .01) { discard; }
    let decay = 1. - smoothstep(.23, 1., life);
    let glow = edge * edge;
    var color = mix(vec3f(2.7, 1.33, .25), vec3f(1.1, .13, .017), min(1., life * 1.3 + (1. - glow) * .28));
    var alpha = glow * decay * .87;
    if (kind == 1.) {
      color = vec3f(.14, .123, .111) * (.68 + seed * .62);
      alpha = edge * (.2 + life * .24) * (1. - life) * .7;
    } else if (kind == 2.) {
      color = vec3f(2.8, 1.1, .25);
      alpha = edge * decay;
    } else if (kind >= 3.) {
      color = tint;
      alpha = glow * smoothstep(0., select(.14, .08, kind == 5.), life) * decay;
      if (kind == 4.) { alpha = edge * smoothstep(0., .25, life) * decay * (.29 + seed * .12); }
    }
    return vec4f(color, alpha * transmission);
  }
`
