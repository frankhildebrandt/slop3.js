export { viewDepthGlsl } from './view-depth.js'

/** Evaluate derivatives in uniform control flow. Prefer the smaller depth jump on each axis. */
export const depthNormalsGlsl = /* glsl */ `
  vec3 s3CrossNormal(vec3 dx, vec3 dy) {
    vec3 perpendicular = cross(dx, dy);
    float size = length(perpendicular);
    return size > 1e-8 ? perpendicular / size : vec3(0.0, 0.0, 1.0);
  }
  vec3 s3FaceNormal(vec3 position) {
    return s3CrossNormal(dFdx(position), dFdy(position));
  }
  vec3 s3DepthNormal(vec3 center, vec3 right, vec3 left, vec3 up, vec3 down) {
    vec3 dx = abs(right.z - center.z) < abs(center.z - left.z) ? right - center : center - left;
    vec3 dy = abs(up.z - center.z) < abs(center.z - down.z) ? up - center : center - down;
    return s3CrossNormal(dx, dy);
  }
`

/** Reconstruct four neighbors spaced by one output pixel, even for a reduced-resolution pass. */
export const depthNormalAtGlsl = /* glsl */ `
  vec3 s3NormalAt(highp sampler2D depth, vec2 uv, vec2 stepUv, vec3 center, mat4 inverseProjection) {
    vec2 right = uv + vec2(stepUv.x, 0.0), left = uv - vec2(stepUv.x, 0.0);
    vec2 up = uv + vec2(0.0, stepUv.y), down = uv - vec2(0.0, stepUv.y);
    return s3DepthNormal(center,
      s3ViewPosition(right, s3DepthAt(depth, right), inverseProjection),
      s3ViewPosition(left, s3DepthAt(depth, left), inverseProjection),
      s3ViewPosition(up, s3DepthAt(depth, up), inverseProjection),
      s3ViewPosition(down, s3DepthAt(depth, down), inverseProjection));
  }
`
