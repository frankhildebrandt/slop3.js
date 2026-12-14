/** Project seven paint masks in signed face coordinates centered at eye height. */
export const markingsGlsl = /* glsl */ `
  float s3FoldedMarking(vec2 p, float side, int marking) {
    vec2 cheek = p - vec2(.49, -.32);
    if (marking == 1) {
      vec2 dotCell = fract(cheek * 14.0 + sin(floor(cheek.y * 14.0))) - .5;
      return (1.0 - smoothstep(.12, .23, length(dotCell))) * (1.0 - smoothstep(.19, .35, length(cheek)));
    }
    if (marking == 2) return step(0.0, side) * (1.0 - smoothstep(.018, .038, abs(cheek.x - cheek.y * .35))) * step(abs(cheek.y), .47);
    if (marking == 3) return step(abs(cheek.x), .30) * step(abs(cheek.y), .31) * smoothstep(.3, .65, cos((cheek.y + cheek.x * .55) * 26.0));
    if (marking == 4) return 1.0 - smoothstep(.17, .19, p.x + abs(p.y - .42));
    if (marking == 5) return step(abs(cheek.x), .18) * (1.0 - smoothstep(.025, .047, abs(abs(cheek.x) - abs(cheek.y) * .7)));
    if (marking == 6) return 1.0 - smoothstep(.11, .15, length((p - vec2(.77, .23)) * vec2(1.0, .66)));
    if (marking == 7) return 1.0 - smoothstep(.93, 1.0, length((p - vec2(.37, .02)) * vec2(1.7, 5.0)));
    return 0.0;
  }

  float s3FaceMarking(vec2 point, int marking) {
    return s3FoldedMarking(vec2(abs(point.x), point.y), point.x, marking);
  }
`
