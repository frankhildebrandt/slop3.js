export const mountains = /* glsl */ `
  float summits(vec2 p) {
    vec2 q = p * vec2(4.3, 5.6);
    float stone = 0., scale = .55;
    mat2 bend = mat2(1.62, 1.21, -1.21, 1.62);
    for (int i = 0; i < 7; ++i) {
      float spine = 1. - abs(2. * s3Noise(q) - 1.);
      stone += scale * spine * spine;
      scale *= .44;
      q = bend * q + vec2(5.1, 1.7);
    }
    return stone;
  }

  float rangeHeight(vec2 p) {
    float pass = abs(p.x - .115 * sin(7. * p.y - 1.));
    float valley = smoothstep(.015, .48, pass);
    float wall = 1. - smoothstep(0., .27, abs(p.y - .73 - .12 * sin(4. * p.x)));
    float west = max(0., 1. - length((p - vec2(-.27,.64)) * vec2(3.,4.)));
    float east = max(0., 1. - length((p - vec2(.265,.81)) * vec2(3.6,4.2)));
    float height = valley * 135. + wall * 164. + 186. * west + 206. * east;
    float stone = summits(p + vec2(.8, 2.7));
    return 35. + (height + 181. * stone) * (.69 + .42 * dial.x);
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - vec2(.5 * size.x, 0.)) / size.y;
    float h = rangeHeight(p);
    float packedY = floor(h * 4. + .5);
    pixel = vec4(mod(packedY, 256.), floor(packedY / 256.), 0., 255.) / 255.;
  }
`
