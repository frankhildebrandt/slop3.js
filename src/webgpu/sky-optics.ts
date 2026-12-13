/** Spectrum used by both arcs of the double rainbow. */
export const rainbowBandWgsl = /* wgsl */ `
  fn rainbowBand(angle: f32, inner: f32, outer: f32, reverse: bool) -> vec3f {
    let across = saturate((angle - inner) / (outer - inner));
    let red = select(across, 1. - across, reverse);
    let hue = (1. - red) * .76;
    let color = saturate(abs(fract(hue + vec3f(1., 2. / 3., 1. / 3.)) * 6. - 3.) - 1.);
    let edge = smoothstep(0., .25, min(angle - inner, outer - angle));
    return color * sqrt(max(sin(red * 3.14159), 0.)) * edge;
  }
`

interface SkyOptics {
  primary?: readonly [number, number]
  secondary?: readonly [number, number]
  halo?: number
}

/** Configure angular radii in degrees. Supply rainbowBandWgsl once before this function. */
export function skyOpticsWgsl({ primary = [40.2, 42.4], secondary = [50.5, 53.8], halo = 22 }: SkyOptics = {}) {
  const angles = [0, ...primary, ...secondary, 180]
  if (angles.some((n, i) => !Number.isFinite(n) || i > 0 && Math.fround(n) <= Math.fround(angles[i - 1])) ||
    !Number.isFinite(halo) || Math.fround(halo) <= 0 || Math.fround(halo) >= 90) {
    throw new RangeError('Expected increasing rainbow angles between 0° and 180° and a halo between 0° and 90°.')
  }
  return /* wgsl */ `
  fn weatherSky(ray: vec3f, sun: vec3f, bow: f32, halo: f32, heading: vec2f,
      flash: f32, sheet: f32, cloud: f32) -> vec3f {
    var color = vec3f(0.);
    if (bow > .01 && ray.y >= -.02) {
      let angle = degrees(acos(clamp(dot(ray, -sun), -1., 1.)));
      let primary = rainbowBand(angle, ${primary[0]}, ${primary[1]}, false);
      let secondary = rainbowBand(angle, ${secondary[0]}, ${secondary[1]}, true);
      let inside = (1. - smoothstep(${primary[0] - 3}, ${primary[0]}, angle)) * .04;
      let foot = smoothstep(-.02, .05, ray.y) * (1. - smoothstep(.5, .95, ray.y) * .55);
      color += (primary * .5 + secondary * .17 + inside) * bow * foot;
    }
    if (halo > .01 && sun.y > -.02) {
      let angle = degrees(acos(clamp(dot(ray, sun), -1., 1.)));
      let radius = f32(${halo});
      let ring = smoothstep(radius - .8, radius, angle) * exp(-max(angle - radius, 0.) * .8);
      let tint = mix(vec3f(1., .5, .3), vec3f(.92, .96, 1.05), smoothstep(radius, radius + 1.5, angle));
      let delta = vec2f((angle - radius - .6) * 1.2, (ray.y - sun.y) * 16.);
      let dogs = exp(-dot(delta, delta));
      color += (tint * ring * .17 + vec3f(1.15, .92, .74) * dogs * .42) * halo * smoothstep(-.02, .1, sun.y);
    }
    if (flash > .01) {
      let forward = dot(normalize(ray.xz + .0001), heading);
      let bank = exp(-max(ray.y, 0.) * 7.5) * smoothstep(-.02, .04, ray.y);
      let spread = smoothstep(-.1, .85, forward);
      color += vec3f(.18, .23, .33) * flash + vec3f(.86, .66, 1.12) * bank * spread * (.35 + cloud) * flash * sheet * 2.2;
      let side = ray.x * heading.y - ray.z * heading.x;
      let bend = sin(ray.y * 37.) * .011 + sin(ray.y * 127. + sin(ray.y * 69.) * 3.) * .009;
      let end = smoothstep(.015, .08, ray.y) * (1. - smoothstep(.36, .48, ray.y));
      let bolt = exp(-abs(side - bend) * 860.) + exp(-abs(side - bend) * 168.) * .23;
      let fork = exp(-abs(side - bend - (.27 - ray.y) * .28) * 930.) * (1. - smoothstep(.25, .27, ray.y));
      color += vec3f(.76, .83, 1.) * (bolt + fork * .4) * end * spread * flash * (1. - sheet) * 4.;
    }
    return color;
  }
`
}
