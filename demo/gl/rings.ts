/** Orthographic sphere and ring plane. Both cast shadows along the same light direction. */
export const rings = /* glsl */ `
  float belts(float r, float edge) {
    float inner = smoothstep(1.14, 1.31, r) * .32;
    float dense = smoothstep(1.36, 1.36 + edge, r);
    float sheet = 1. - smoothstep(2.06, 2.06 + edge, r);
    float gap = smoothstep(.018, .018 + edge, abs(r - 1.765));
    float groove = smoothstep(.005, .005 + edge, abs(r - 1.977));
    float grains = s3Noise(vec2(r * 112., 4.));
    float fine = 1. - smoothstep(.012, .054, edge);
    float bands = .67 + .19 * sin(r * 42.) + fine * (.18 * sin(r * 136.) + .28 * (grains - .5));
    float dust = .34 * (1. - smoothstep(.003, .003 + edge, abs(r - 2.125)));
    return (inner + dense * .56) * sheet * gap * groove * bands + dust;
  }

  vec3 gas(vec3 n, float spin) {
    float lat = n.y;
    vec2 uv = vec2(atan(n.x, n.z) * 1.9 + spin + .33 * sin(lat * 19.), lat * 9.);
    float drift = s3CloudShape(uv, 1.);
    float b = lat + (drift - .5) * .048;
    float clouds = s3Noise(vec2(uv.x * 3., b * 86.));
    float stripes = smoothstep(-.8, 1., sin(b * 28.) + .3 * sin(b * 64.) + .1 * sin(b * 151.));
    vec3 color = mix(vec3(.015, .116, .236), vec3(.10, .59, .63), stripes * .56 + drift * .53);
    color += vec3(.39, .45, .35) * (smoothstep(.59, .82, clouds) * .34 + smoothstep(.63, .8, drift));
    color = mix(color, vec3(.91, .69, .44), .72 * exp(-abs(b + .145) * 23.) * clouds);
    return color * (.64 + .62 * clouds);
  }

  vec3 planet(vec3 sky, vec2 q, float radius, float opening, float energy) {
    float edge = 1. / (size.y * radius);
    float tilt = sqrt(1. - opening * opening);
    vec3 axis = vec3(0., tilt, opening);
    vec3 light = normalize(vec3(-.93, .68, -.13));
    float d = length(q);
    vec3 point = vec3(q, sqrt(max(0., 1. - d * d)));
    vec3 normal = normalize(point);
    float lit = dot(normal, light);
    vec3 haze = mix(vec3(.09, .52, .83), vec3(1.3, .74, .25), smoothstep(-.24, .94, lit));
    sky += energy * haze * (.40 * exp(-abs(d - 1.) * 79.) + .079 * exp(-abs(d - 1.) * 9.));
    if (d < 1. + edge) {
      vec3 map = vec3(normal.x, dot(axis, normal), normal.z * tilt - normal.y * opening);
      float distanceToPlane = -dot(point, axis) / dot(light, axis);
      float shadow = distanceToPlane > 0. ? belts(length(point + distanceToPlane * light), edge) : 0.;
      float diffuse = max(0., lit + .12) * (1. - shadow * .87);
      vec3 surface = gas(map, .074 * time) * (vec3(.17, .18, .26) + energy * diffuse * vec3(1.34, 1.13, .98));
      surface += haze * pow(1. - normal.z, 3.) * (.16 + energy * smoothstep(-.35, .64, lit));
      sky = mix(sky, surface, 1. - smoothstep(1. - edge, 1. + edge, d));
    }
    vec3 ring = vec3(q, -q.y * tilt / opening);
    float r = length(ring);
    float width = max(edge, dot(abs(ring.xy), vec2(edge, edge / (opening * opening))) / max(1., r));
    if (r < 1.12 || r > 2.15 || (d < 1. && ring.z < point.z)) return sky;
    vec3 shadowRay = ring + light * max(0., -dot(light, ring));
    float sunshine = smoothstep(.98, 1.04, length(shadowRay));
    float dust = s3Noise(vec2(r * 36., .6));
    vec3 ice = mix(vec3(.45, .34, .28), vec3(.98, .87, .69), dust);
    vec3 color = ice * (vec3(.15, .17, .24) + vec3(1.4, 1.2, .98) * sunshine * energy);
    return mix(sky, color, clamp(belts(r, width), 0., 1.));
  }
`
