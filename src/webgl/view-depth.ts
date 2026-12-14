/** Conventional perspective depth, with far at one. UVs originate at the bottom left. */
export const viewDepthGlsl = /* glsl */ `
  float s3DepthAt(highp sampler2D image, vec2 uv) {
    #ifdef S3_DEPTH_ALPHA
      return textureLod(image, uv, 0.0).a;
    #else
      return textureLod(image, uv, 0.0).r;
    #endif
  }
  float s3ViewDistance(float depth, vec2 planes) {
    return -(planes.x * planes.y / ((planes.y - planes.x) * depth - planes.y));
  }
  vec3 s3ViewPosition(vec2 uv, float depth, mat4 inverseProjection) {
    vec4 view = inverseProjection * vec4(vec3(uv, depth) * 2.0 - 1.0, 1.0);
    return view.xyz / view.w;
  }
  vec2 s3ProjectView(vec3 position, mat4 projection) {
    vec4 clip = projection * vec4(position, 1.0);
    return clip.xy / clip.w * 0.5 + 0.5;
  }
`

/** Use previous view-projection × current camera world to map a view position into the last frame. */
export const reprojectionGlsl = /* glsl */ `
  vec2 s3PreviousUv(vec3 position, mat4 viewToPreviousClip) {
    vec4 clip = viewToPreviousClip * vec4(position, 1.0);
    return clip.w > 1e-4 ? clip.xy / clip.w * 0.5 + 0.5 : vec2(-1.0);
  }
`
