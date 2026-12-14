/** Seven geometric paint masks projected onto signed face coordinates, centered at eye height. */
export const markingsWgsl = /* wgsl */ `
  fn faceMarking(point: vec2f, marking: i32) -> f32 {
    let p = vec2f(abs(point.x), point.y);
    let cheek = p - vec2f(.49, -.32);
    var pigment = 0.;
    switch marking {
      case 1: {
        let cell = fract(cheek * 14. + sin(floor(cheek.y * 14.))) - .5;
        pigment = (1. - smoothstep(.12, .23, length(cell))) * (1. - smoothstep(.19, .35, length(cheek)));
      }
      case 2: {
        pigment = step(0., point.x) * (1. - smoothstep(.018, .038, abs(cheek.x - cheek.y * .35))) * step(abs(cheek.y), .47);
      }
      case 3: {
        pigment = step(abs(cheek.x), .30) * step(abs(cheek.y), .31) * smoothstep(.3, .65, cos((cheek.y + cheek.x * .55) * 26.));
      }
      case 4: { pigment = 1. - smoothstep(.17, .19, p.x + abs(p.y - .42)); }
      case 5: { pigment = step(abs(cheek.x), .18) * (1. - smoothstep(.025, .047, abs(abs(cheek.x) - abs(cheek.y) * .7))); }
      case 6: { pigment = 1. - smoothstep(.11, .15, length((p - vec2f(.77, .23)) * vec2f(1., .66))); }
      case 7: { pigment = 1. - smoothstep(.93, 1., length((p - vec2f(.37, .02)) * vec2f(1.7, 5.))); }
      default: {}
    }
    return pigment;
  }
`
