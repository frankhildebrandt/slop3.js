/** Fade the critical-angle window at the surface and along deep underwater rays. */
export const refractionWindowGlsl = /* glsl */ `
  float s3WaterIndex(float depth) {
    return mix(1.0, 1.333, smoothstep(0.0, 1.6, depth));
  }

  float s3AirWindow(float facing, float index) {
    float critical = sqrt(max(0.0, 1.0 - 1.0 / (index * index)));
    return smoothstep(critical, critical + 0.14, facing);
  }

  float s3SkyWindow(float up, float depth, float index, float exposure) {
    float travel = depth / max(up, 0.001);
    return exposure * s3AirWindow(up, index) * (1.0 - smoothstep(10.0, 22.0, travel));
  }
`
