/** Apply time-varying grain to a display pixel. Pass pixel coordinates, seconds and peak amplitude. */
export const filmGrainGlsl = /* glsl */ `
  vec3 s3FilmGrain(vec3 color, vec2 pixel, float seconds, float grain) {
    float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
    pixel += fract(seconds * 7.31) * 113.0;
    float noise = fract(52.9829189 * fract(dot(pixel, vec2(0.06711056, 0.00583715)))) - 0.5;
    return color + noise * grain * (0.35 + 4.0 * luminance * (1.0 - luminance));
  }
`
