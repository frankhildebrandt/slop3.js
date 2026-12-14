import { waterWavesGlsl } from 'slop3.js/webgl/water-waves'

export const current = [waterWavesGlsl, /* glsl */ `
  vec2 pondSlope(vec2 position, float seconds, float chop) {
    vec2 dir = vec2(.8, .6);
    vec2 p = s3WavePoint(position, dir * .18, seconds);
    vec2 wind = vec2(dot(p, dir), dot(p, vec2(-dir.y, dir.x)));
    return s3WaveSlope(p, wind, dir, seconds, chop, .18);
  }
`]
