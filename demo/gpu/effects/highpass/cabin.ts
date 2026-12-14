export const cabin = /* wgsl */ `
  fn map(p: vec3f) -> vec2f {
    let body = box(p, vec3f(.98, .68, .605)) - .16;
    let trim = box(p - vec3f(0., .76, 0.), vec3f(1.12, .025, .73)) - .065;
    let base = box(p + vec3f(0., .83, 0.), vec3f(.94, .04, .55)) - .035;
    var obj = vec2f(body, 1.);
    obj = nearest(obj, vec2f(base, 2.));
    obj = nearest(obj, vec2f(trim, 3.));
    let neck = box(p - vec3f(0., 1., 0.), vec3f(.32, .087, .33));
    let arm = box(p - vec3f((p.y - 1.24) * .2, 1.39, 0.), vec3f(.07, .53, .065));
    let bracket = box(p - vec3f(.08, 1.85 + p.x * .15, 0.), vec3f(.43, .064, .108));
    obj = nearest(obj, vec2f(min(arm, min(neck, bracket)), 2.));
    let roller = p - vec3f(.08, 1.95 + p.x * .15, 0.);
    let wheel = length(vec2f(abs(roller.x) - .32, roller.y)) - .112;
    return nearest(obj, vec2f(max(wheel, abs(p.z) - .134), 4.));
  }

  fn enamel(p: vec3f, n: vec3f, ray: vec3f, id: f32) -> vec3f {
    let dark = vec3f(.028, .04, .067);
    let light = normalize(vec3f(-.78, .67, .38));
    let back = reflect(ray, n);
    let bend = pow(1. - saturate(dot(n, -ray)), 3.);
    let edge = pow(saturate(dot(back, light)), 35.);
    let direct = saturate(dot(n, light));
    let east = abs(n.x) > .5;
    let along = select(p.x, p.z, east);
    let uv = vec2f(along, p.y);
    let width = select(1.14, .765, east);
    var paint = vec3f(.88, .077, .032);
    if (id == 1.) {
      let q = abs(p.y + .268);
      if (q < .063) { paint = vec3f(1., .77, .32); }
      if (q < .016) { paint = dark; }
      let emblem = abs(uv - vec2f(.0, -.558));
      if (max(emblem.x, emblem.y) < .135 && min(emblem.x, emblem.y) < .04) { paint = vec3f(.995, .95, .86); }
      let rib = abs(abs(along) - width * .335);
      let side = width - abs(along);
      let rim = min(min(p.y + .123, .664 - p.y), side - .083);
      if (rim > -.019 || abs(p.y + .811) < .021) { paint = dark; }
      if (rim > .026 && rib > .036) {
        let sky = mix(vec3f(.045, .096, .16), vec3f(.31, .65, .76), smoothstep(-.12, .59, p.y));
        let h = .28 + .18 * sin(along * 4.6) + .05 * noise(uv * 23.);
        let inside = h + .015 > p.y;
        var glass = mix(sky, vec3f(.026, .081, .13), select(.0, .68, inside));
        let bars = abs(fract(along * 1.21 - .52 * p.y) - .25);
        glass += vec3f(.46, .55, .55) * (.4 * (1. - smoothstep(.09, .13, bars))
          + .36 * (1. - smoothstep(.01, .017, abs(bars - .159))));
        glass += vec3f(.26, .17, .05) * smoothstep(.28, .66, p.y);
        let seat = length(vec2f(fract(along * 1.71 + .42) - .5, (p.y - .017) * 1.38));
        if (seat < .15) { glass *= .17; }
        return glass * (.8 + .2 * direct) + edge * .97 + .18 * bend;
      }
      if (abs(rib - .028) < .009 && rim > 0.) { paint = vec3f(.64, .7, .8); }
      if (p.y < -.44 && p.y > -.653 && abs(along) > .41 && side > .27) {
        paint = select(dark, paint, fract(p.y * 28.) > .45);
      }
    } else if (id == 3.) {
      paint = mix(vec3f(.77, .082, .028), vec3f(.96, .85, .71), smoothstep(.765, .806, p.y));
    } else {
      paint = select(dark, vec3f(.47, .46, .44), id == 4. && abs(p.y - 1.95 - .15 * p.x) < .035);
    }
    let rimLight = pow(saturate(dot(n, normalize(vec3f(-.7, .31, -.65)))), 2.);
    let sheen = vec3f(1., .79, .54) * (.52 * rimLight + edge * .94);
    return paint * (.54 + .73 * direct + .24 * n.y) + sheen + .081 * bend;
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let ray = sight(frag.xy);
    let eye = rig.eye;
    let hit = trace(eye, ray);
    let p = eye + ray * hit.x;
    var col = vec3f(0.);
    if (hit.y > 0.) {
      col = enamel(p, face(p, hit.x), ray, hit.y);
    } else {
      col = highlands(ray);
    }
    let wire = eye - ray * (eye.z / min(-.001, ray.z));
    let slope = wire.y - 1.945 - wire.x * .15;
    let d = min(abs(slope) - .028, abs(slope - .275) - .014);
    let aa = max(.004, length(wire - eye) / u.size.y * .75);
    if (wire.z - p.z > -.024) {
      let metal = vec3f(.043, .055, .087) + .09 * smoothstep(.004, .026, slope);
      col = mix(col, metal, 1. - smoothstep(-aa, aa, d));
    }
    let flare = vec2f(atan2(ray.x, -ray.z) + .71, ray.y - .155);
    col += vec3f(.58, .27, .09) * exp(-6. * length(flare));
    col += motes(frag.xy / 42. + vec2f(u.time * .31, -.26 * u.time), u.time) * .35;
    return finish(col, frag.xy);
  }
`
