/** Stylized iridescence on a front face. Return linear RGB with straight alpha for compositing. */
export const soapFilmGlsl = /* glsl */ `
  vec4 s3SoapFilm(vec3 normal, vec3 sight, vec3 tint, float phase) {
    vec3 n = normalize(normal);
    float v = clamp(dot(n, normalize(sight)), 0., 1.);
    float rim = pow(1. - v, 1.7);
    float glint = pow(max(dot(n, normalize(vec3(-.44, .54, .71))), 0.), 90.);
    glint += .88 * pow(max(dot(n, normalize(vec3(.32, -.78, .54))), 0.), 64.);
    float bands = v * 13. + n.y * 3. + phase;
    vec3 hue = .55 + .45 * sin(bands + vec3(3., 1., 0.));
    vec3 rgb = mix(tint, hue, .52) + vec3(2. * rim + glint);
    return vec4(rgb, clamp(.12 + .89 * rim + glint + .18 * pow(v, 21.), 0., 1.));
  }
`
