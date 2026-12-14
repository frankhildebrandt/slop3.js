/** Distances in units of viewport height with a one-pixel soft edge. */
export const shapes = /* glsl */ `
  float ink(float distance) {
    return 1. - smoothstep(-.8 / size.y, .8 / size.y, distance);
  }
  float box(vec2 p, vec2 halfSize) {
    vec2 d = abs(p) - halfSize;
    return min(max(d.x, d.y), 0.) + length(max(d, 0.));
  }
  float line(vec2 p, vec2 a, vec2 b) {
    vec2 ab = b - a;
    return length(p - a - ab * clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.));
  }
  mat2 turn(float angle) {
    float c = cos(angle), s = sin(angle);
    return mat2(c, s, -s, c);
  }
  float falloff(vec2 p) {
    return exp(-dot(p, p));
  }
`
