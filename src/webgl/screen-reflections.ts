/** March up to 40 steps in view space and refine a depth crossing with five bisections. */
export const screenReflectionsGlsl = /* glsl */ `
  #ifndef S3_REFLECTION_MATRIX
    uniform mat4 s3ReflectionMatrix;
    #define S3_REFLECTION_MATRIX s3ReflectionMatrix
  #endif

  vec2 s3ReflectionUv(vec3 point, out float distance) {
    vec4 clip = S3_REFLECTION_MATRIX * vec4(point, 1.0);
    distance = clip.w;
    return clip.xy / max(clip.w, 1e-4) * 0.5 + 0.5;
  }

  bool s3OffScreen(vec2 uv) { return any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0))); }

  vec4 s3TraceReflection(highp sampler2D history, vec3 position, vec3 normal,
    float enabled, float jitter) {
    vec3 ray = reflect(normalize(position), normal);
    float facing = 1.0 - smoothstep(0.1, 0.55, ray.z);
    if (enabled < 0.5 || facing <= 0.0) return vec4(0.0);
    float viewDistance = -position.z;
    float stride = 0.1 + viewDistance * 0.03;
    vec3 point = position + normal * (0.02 + viewDistance * 0.004) + ray * stride * jitter;
    for (int i = 0; i < 40; i++) {
      point += ray * stride;
      float rayDistance;
      vec2 uv = s3ReflectionUv(point, rayDistance);
      if (rayDistance <= 0.0 || s3OffScreen(uv)) break;
      float behind = rayDistance - textureLod(history, uv, 0.0).a;
      if (behind > 0.0 && behind < stride * 2.5 + 0.15) {
        vec3 front = point - ray * stride;
        for (int j = 0; j < 5; j++) {
          vec3 middle = (front + point) * 0.5;
          vec2 middleUv = s3ReflectionUv(middle, rayDistance);
          if (rayDistance > textureLod(history, middleUv, 0.0).a) point = middle; else front = middle;
        }
        uv = s3ReflectionUv(point, rayDistance);
        vec2 edge = smoothstep(vec2(0.0), vec2(0.08), min(uv, 1.0 - uv));
        return vec4(textureLod(history, uv, 0.0).rgb, facing * edge.x * edge.y * (1.0 - float(i) / float(40)));
      }
      stride *= 1.06;
    }
    return vec4(0.0);
  }
`
