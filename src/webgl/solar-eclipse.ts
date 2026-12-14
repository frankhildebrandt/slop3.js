/** Darken the background inside the occluder and add the corona only outside its limb. */
export const solarEclipseGlsl = /* glsl */ `
  vec3 s3SolarEclipse(vec3 sky, float facing, float coverage, float openSky) {
    if (coverage <= .01 || facing <= .993) return sky;
    float radius = sqrt(max(0.0, 2.0 * (1.0 - facing)));
    float rim = exp(-abs(radius - .026) * 150.0);
    float scattering = exp(-radius * 31.0);
    float disk = 1.0 - smoothstep(.023, .026, radius);
    float edge = 1.0 - smoothstep(.075, .118, radius);
    vec3 corona = vec3(1.08, 1.31, 1.19) * (rim * 2.0 + scattering * .34) * (1.0 - disk) * edge;
    return mix(sky, sky * (1.0 - .94 * disk) + corona, openSky * coverage);
  }
`
