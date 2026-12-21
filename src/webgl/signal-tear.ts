/** Horizontal tracking faults. Use the same offset for every sample in a row of a frozen frame. */
export const signalTearGlsl = /* glsl */ `
  float s3SignalOffset(float y, float frame, float rows, float amount) {
    float row = floor(y * rows);
    float tear = sin(574. * row + mod(floor(frame), 1024.) * 22.38);
    return amount * .043 * smoothstep(.78, 1., abs(tear)) * tear;
  }

  vec3 s3SignalTear(sampler2D image, vec2 uv, float frame, float rows, float amount) {
    vec2 p = uv + vec2(s3SignalOffset(uv.y, frame, rows, amount), 0.);
    vec2 gap = vec2(amount * .007, 0.);
    return vec3(texture(image, p + gap).r, texture(image, p).g, texture(image, p - gap).b);
  }
`
