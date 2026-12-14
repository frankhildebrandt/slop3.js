import { seaPhasesGlsl, seaSlopeGlsl } from 'slop3.js/webgl/ocean-waves'

export const swell = [seaPhasesGlsl, seaSlopeGlsl, /* glsl */ `
  vec3 surfaceSwell(vec2 p, float seconds, float height) {
    vec2 wind = vec2(.8, .6);
    vec2 freq = vec2(.41, .67);
    vec2 heading = s3SeaHeading(p, wind, vec2(0.));
    vec4 phase = s3SeaPhases(heading, wind, seconds * vec2(.99, 1.56), freq, vec2(.8, .6));
    return s3Swell(phase, wind, freq, .48, height);
  }
`]
