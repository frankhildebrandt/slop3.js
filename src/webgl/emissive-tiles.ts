/** Multiply emission inside a square atlas tile. tile is the lower-left UV and usable width. */
export const flowEmissionGlsl = /* glsl */ `
  vec3 s3FlowEmission(vec3 radiance, vec2 coords, vec3 tile, float clock, float warmth) {
    vec2 uv = (coords - tile.xy) / tile.z;
    if (any(lessThan(uv, vec2(-.001))) || any(greaterThan(uv, vec2(1.001)))) return radiance;
    float heat = sin(clock * 1.4 + uv.x * 6.28318) * sin(clock * .8 - uv.y * 6.28318);
    return radiance * (1.22 + .28 * heat) * mix(vec3(1.), vec3(1.02, .55, .26), warmth);
  }
`

/** Vary three bands of glowing coals independently of the flowing tile. */
export const flickerEmissionGlsl = /* glsl */ `
  float s3FlickerEmission(vec2 coords, vec3 tile, float clock) {
    vec2 uv = (coords - tile.xy) / tile.z;
    if (any(lessThan(uv, vec2(-.001))) || any(greaterThan(uv, vec2(1.001)))) return 1.;
    float draught = sin(clock * 5.3 + uv.x * 17.) * sin(clock * 3.1 - uv.y * 11.);
    float breath = sin(clock * 1.7 + floor(uv.x * 3.) * 2.1);
    return 1.05 + .3 * draught + .22 * breath;
  }
`
