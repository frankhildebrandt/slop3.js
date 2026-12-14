/** Henyey–Greenstein phase function. Positive asymmetry favors forward scattering. */
export const volumePhaseGlsl = /* glsl */ `
  float s3VolumePhase(float cosine, float g) {
    return (1.0 - g * g) / (12.566371 * pow(1.0 + g * g - 2.0 * g * cosine, 1.5));
  }
`

/** Integrate along a finite ray. The caller can supply visibility in the same coordinate space. */
export const volumeMarchGlsl = /* glsl */ `
  float s3VolumeMarch(vec3 origin, vec3 ray, float reach, float density, float jitter) {
    float stride = reach / 28.0;
    float travel = stride * jitter;
    float scattered = 0.0;
    for (int i = 0; i < 28; i++) {
      #ifdef S3_VOLUME_VISIBILITY
        float visibility = S3_VOLUME_VISIBILITY(origin + ray * travel);
      #else
        float visibility = 1.0;
      #endif
      scattered += visibility * exp(-density * travel);
      travel += stride;
    }
    return scattered * stride * density;
  }
`
