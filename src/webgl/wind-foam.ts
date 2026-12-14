/** Compute filtered whitecaps and shallow breakers from wind coordinates, signed crest and positive depth. */
export const windFoamGlsl = /* glsl */ `
  float s3WindFoam(vec2 heading, float crest, float waterColumn, float ocean,
    float foam, float storm, float seconds, float quality) {
    if (foam < 0.005) return 0.0;
    float ribbons = sin(heading.x * 0.84 + sin(heading.y * 1.16) * 1.2 - seconds * 1.2) * 0.28
      + sin(heading.y * 2.8 + heading.x * 1.4) * 0.21;
    float lace = sin(heading.y * 5.3 + cos(heading.x * 4.1) + seconds * 1.4);
    if (quality > 0.0) ribbons += sin(heading.y * 6.3 + heading.x * .48 - seconds * 1.7) * storm * .09;
    float detail = 1.0 - smoothstep(0.35, 1.4, fwidth(heading.x) + fwidth(heading.y));
    float streaks = smoothstep(-0.11, 0.35, ribbons + lace * 0.11 * detail);
    float openSea = smoothstep(0.37, 0.78, crest + ribbons * 0.37) * streaks * ocean;
    float surf = smoothstep(0.25, 1.6, waterColumn) * (1.0 - smoothstep(3.0, 7.8, waterColumn));
    float shoreBreak = smoothstep(0.09, 0.66, crest + ribbons * 0.38) * surf;
    return foam * detail * (0.86 * openSea + 0.67 * shoreBreak);
  }
`
