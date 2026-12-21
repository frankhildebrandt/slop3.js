/** Map a shrinking CRT picture and composite linear scanlines, flyback and phosphor emission. */
export const crtRasterGlsl = /* glsl */ `
  vec2 s3CrtUv(vec2 uv, vec2 extent) {
    return .5 + (uv - .5) / max(vec2(.003), extent);
  }

  vec3 s3CrtRaster(vec3 color, vec2 uv, vec4 power, vec3 phosphor, float rows, float seconds) {
    vec2 p = abs(uv * 2. - 1.);
    vec2 edge = p - power.xy;
    float inside = 1. - smoothstep(-.009, .008, max(edge.x, edge.y));
    float scan = uv.y * rows;
    float detail = 1. - smoothstep(.21, .56, fwidth(scan));
    float flyback = smoothstep(.91, 1., fract(uv.y * .77 + seconds * .39));
    float gain = 1. + .135 * detail * sin(6.2831853 * scan) - .098 * flyback;
    float corners = 1. - .33 * min(1., pow(p.x, 10.) + pow(p.y, 10.));
    float distanceToBeam = length(max(vec2(0.), edge));
    float beam = 1.28 * exp(-distanceToBeam * 158.) + .27 * exp(-distanceToBeam * 19.);
    return color * (gain * corners * inside * power.z) + phosphor * (power.w * beam);
  }
`
