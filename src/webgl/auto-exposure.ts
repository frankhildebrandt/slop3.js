/** Keep weighted log luminance and its weight together through filtering and reduction. */
export const meteringGlsl = /* glsl */ `
  vec2 s3Meter(vec3 color, vec2 uv) {
    float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
    vec2 offset = uv - 0.5;
    float weight = mix(1.0, 0.3, smoothstep(0.1, 0.5, length(offset)));
    return vec2(log(max(luminance, 1e-4)) * weight, weight);
  }
  float s3Exposure(vec2 sums, float reference, float compensation, vec2 bounds) {
    float average = exp(sums.r / max(sums.g, 1e-4));
    return clamp(pow(reference / average, compensation), bounds.x, bounds.y);
  }
`

/** Follow any scalar measurement, keeping the finite value across an invalid sample. */
export const adaptationGlsl = /* glsl */ `
  float s3Adapt(float previous, float target, float elapsed, vec2 speeds) {
    if (isnan(target) || isinf(target)) target = previous;
    if (isnan(previous) || isinf(previous)) previous = target;
    float speed = target > previous ? speeds.x : speeds.y;
    return mix(previous, target, 1.0 - exp(-elapsed * speed));
  }
`
