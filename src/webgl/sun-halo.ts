/** Angular radius of the ice halo in degrees, shared with other renderers. */
export const haloDegrees = 22

/** Add the ring and paired sun dogs around a unit sun direction. Both vectors use Y up. */
export const sunHaloGlsl = /* glsl */ `
  vec3 s3SunHalo(vec3 ray, vec3 sunDirection, float halo) {
    float sunUp = smoothstep(-.02, .1, sunDirection.y);
    if (halo * sunUp < .01) return vec3(0.0);
    float angle = degrees(acos(clamp(dot(ray, sunDirection), -1.0, 1.0)));
    float ring = smoothstep(${haloDegrees - .8}, ${haloDegrees}.0, angle) * exp(-max(angle - ${haloDegrees}.0, 0.0) * .8);
    vec3 color = mix(vec3(1.0, .5, .3), vec3(.92, .96, 1.05), smoothstep(${haloDegrees}.0, ${haloDegrees + 1.5}, angle)) * ring * .17;
    float dy = (ray.y - sunDirection.y) * 16.0;
    float da = (angle - ${haloDegrees + .6}) * 1.2;
    float level = exp(-(dy * dy));
    float dogs = exp(-(da * da)) * level;
    return (color + vec3(1.15, .92, .74) * dogs * .42) * halo * sunUp;
  }
`
