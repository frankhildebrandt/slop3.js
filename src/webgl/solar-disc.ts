/** Feather the limb in chord units and attenuate the linear HDR sun by atmospheric transmission. */
export const solarDiscGlsl = /* glsl */ `
  vec3 s3SolarDisc(float separation, float radius, float halfWidth, float warmth, float amber, float transmission) {
    float disk = 1.0 - smoothstep(radius - halfWidth, radius + halfWidth, separation);
    vec3 sun = mix(vec3(5.8, 4.15, 2.52), vec3(4.65, 1.28, .24), warmth);
    sun = mix(sun, vec3(6.3, 2.50, .65), amber);
    return sun * disk * transmission;
  }
`
