/** Select the bright sky near the sun. Set pixels hidden by solid geometry to black in the caller. */
export const shaftMaskGlsl = /* glsl */ `
  vec3 s3ShaftMask(vec3 sky, vec2 uv, vec2 sunUv, float aspect) {
    float brightness = max(0.0, dot(sky, vec3(0.2126, 0.7152, 0.0722)) - 0.6);
    vec2 offset = (uv - sunUv) * vec2(aspect, 1.0);
    float halo = exp(-dot(offset, offset) * 28.0);
    return sky * min(brightness, 4.0) * halo;
  }
`

/** Accumulate the mask toward the light with exponential decay and a sub-step start offset. */
export const lightShaftsGlsl = /* glsl */ `
  vec3 s3LightShafts(sampler2D mask, vec2 uv, vec2 sunUv, float reach, float jitter) {
    vec2 stride = (uv - sunUv) * reach / 40.0;
    vec2 point = uv - stride * jitter;
    vec3 sum = vec3(0.0);
    float decay = 1.0;
    for (int i = 0; i < 40; i++) {
      sum += texture(mask, point).rgb * decay;
      decay *= 0.965;
      point -= stride;
    }
    return sum / 40.0 * 2.4;
  }
`
