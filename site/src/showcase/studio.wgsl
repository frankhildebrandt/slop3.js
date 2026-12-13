struct Fragment {
  @builtin(position) clip: vec4f,
  @location(0) local: vec3f,
  @location(1) normal: vec3f,
  @location(2) anchor: vec3f,
  @location(3) tint: vec3f,
  @location(4) uv: vec2f,
  @location(5) @interpolate(flat) kind: u32,
  @location(6) view: vec3f,
  @location(7) eyeNormal: vec3f,
}

fn orbit(p: vec3f) -> vec3f {
  let a = frame.orbit;
  let depth = dot(p.xz, a.yx);
  return vec3f(p.x * a.x - p.z * a.y, p.y * a.z - depth * a.w, p.y * a.w + depth * a.z);
}

// Keep each group rigid. Offset the outside corners along their outward axes.
fn center(grid: vec3f) -> vec3f {
  let corner = max(0., dot(grid, grid) - 2.);
  let lift = sin(dot(grid, vec3f(2., 3., 5.)) + frame.motion.z * 1.45) * .028;
  let offset = vec3f(.12, .115, .085) + vec3f(-.075 * grid.z, .05 * grid.y, .04 * grid.x);
  let spread = frame.motion.w;
  let wave = .23 * grid.y * spread * (1. - spread);
  return grid * (frame.lens.z + frame.motion.y * (corner * offset + lift + wave));
}

fn turn(p: vec3f, angle: f32) -> vec3f {
  let c = cos(angle);
  let s = sin(angle);
  return vec3f(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
}

@vertex fn vertex(@location(0) position: vec4f, @location(1) normal: vec4f,
                  @location(2) anchor: vec4f, @location(3) tint: vec4f) -> Fragment {
  let phase = dot(anchor.xyz, vec3f(1., 3., 9.));
  let spread = frame.motion.w;
  let angle = spread * (.14 * sin(phase + frame.motion.z) + (1. - spread) * .86 * sin(phase));
  let p = turn(position.xyz, angle) + center(anchor.xyz);
  let view = orbit(p) / frame.lens.y;
  let clip = vec4f(view.xy * vec2f(frame.lens.x, 1.) * 2. + vec2f(0., frame.motion.x), .5 - view.z * .5, 1.);
  return Fragment(clip, position.xyz, normal.xyz, anchor.xyz, tint.xyz, vec2f(normal.w, anchor.w),
    u32(position.w), view, orbit(turn(normal.xyz, angle)));
}

// Estimate the angle obscured by each adjacent box, fading contact shadows as the parts separate.
fn occlusion(p: vec3f, axis: vec3f, neighbor: vec3f) -> f32 {
  if (dot(neighbor, neighbor) > 3.) { return 0.; }
  let delta = center(neighbor) - p;
  let distance = length(max(abs(delta) - .48, vec3f(0.)));
  let height = max(0., dot(delta, axis) + .49);
  return height / ((height + distance + .03) * (1. + 12. * distance * distance));
}

fn visibility(local: vec3f, normal: vec3f, grid: vec3f) -> f32 {
  let p = local + center(grid);
  let dx = vec3f(1., 0., 0.);
  let dy = vec3f(0., 1., 0.);
  let dz = vec3f(0., 0., 1.);
  let shade = occlusion(p, normal, grid + dx) + occlusion(p, normal, grid - dx)
            + occlusion(p, normal, grid + dy) + occlusion(p, normal, grid - dy)
            + occlusion(p, normal, grid + dz) + occlusion(p, normal, grid - dz);
  let groove = smoothstep(.33, .5, dot(local, normal));
  return max(.15, 1. - shade * .65) * mix(.46, 1., groove);
}

// Broad windows and two narrow strip lights move across the bevels as the camera turns.
fn studio(r: vec3f, roughness: f32) -> vec3f {
  let blur = roughness * .5;
  let ceiling = smoothstep(-.5, .9, r.y);
  let window = smoothstep(.85 - blur, .99, dot(r, normalize(vec3f(-.62, .7, .4))));
  let left = 1. - smoothstep(.03, .045 + blur, abs(r.x + .72 + r.y * .18));
  let right = 1. - smoothstep(.015, .035 + blur, abs(r.x - .83 + r.y * .24));
  let band = 1. - smoothstep(.02, .06 + blur, abs(r.y + .38 - .16 * r.x));
  return vec3f(.035, .05, .095) + ceiling * vec3f(.48, .56, .76)
    + window * vec3f(2., 2., 1.95) + (left + right + band * .38) * vec3f(1.45, 1.62, 2.);
}

// Three faces and the two straps of the slop3.js mark.
fn mark(p: vec2f) -> f32 {
  let x = abs(p.x);
  let edge = x * .55;
  let top = min(.27 - p.y - edge, p.y - edge - .009);
  let side = min(min(x - .014, .247 - x), min(edge - .021 - p.y, p.y - edge + .27));
  let tape = min(.016 - min(abs(p.y - .137 - edge), abs(p.y - .137 + edge)), p.y - .068);
  let fold = min(.016 - abs(x - .123), min(.079 - p.y, p.y + .049));
  return smoothstep(-.006, .006, min(max(top, side), -max(tape, fold)));
}

fn tile(uv: vec2f, row: f32) -> vec4f {
  let edge = .5 / f32(textureDimensions(atlas).x);
  let point = clamp(fract(uv), vec2f(edge), vec2f(1. - edge));
  return textureSampleLevel(atlas, brush, vec2f(point.x, (row + point.y) / 3.), 0.);
}

@fragment fn pixel(v: Fragment) -> @location(0) vec4f {
  let axis = normalize(v.normal);
  let n = normalize(v.eyeNormal);
  let kind = v.kind;
  let uv = v.uv;
  let major = max(max(abs(axis.x), abs(axis.y)), abs(axis.z));
  let line = 1. - smoothstep(.86, .995, major);
  var paint = v.tint;
  var roughness = .25;
  var emblem = 0.;
  var hole = 0.;
  if (kind == MARBLE || kind == STEEL || kind == AGATE) {
    var coord = uv;
    var row = select(0., 1., kind == STEEL);
    if (kind == AGATE) {
      coord = vec2f(atan2(axis.z, axis.x) / 6.283185 + .34, acos(clamp(axis.y, -1., 1.)) / 3.141593);
      row = 2.;
    }
    let texel = tile(coord, row);
    paint = texel.rgb;
    roughness = texel.a;
  }
  if (kind == GRILLE && abs(axis.y) < .01) {
    let d = length(fract(uv * 9.) - .5);
    let inside = max(abs(uv.x - .5), abs(uv.y - .5)) < .425;
    if (inside) {
      hole = 1. - smoothstep(.194, .247, d);
      paint = mix(paint * (1. + .18 * (1. - smoothstep(.21, .31, d))), vec3f(.035, .044, .08), hole);
    }
  }
  if (kind == LOGO && axis.z > .99) {
    emblem = mark(v.local.xy);
    paint = mix(paint, vec3f(1.), emblem);
  }
  if (kind == CIRCUIT && axis.y > .99) {
    let d = abs(uv - .5);
    let strip = max(d.x, d.y);
    let lane = abs(fract(min(d.x, d.y) * 21. + .5 + max(0., strip - .34) * 13.) - .5);
    let trace = (1. - smoothstep(.035, .085, lane)) * (1. - smoothstep(.38, .44, strip));
    paint = mix(paint, vec3f(.8, 1., 1.), .8 * trace);
  }

  var contact = 1.;
  if (frame.motion.y > 0.) { contact = visibility(v.local, axis, v.anchor); }
  let light = normalize(vec3f(-.48, .74, .56));
  let diffuse = .33 + .21 * n.y + .8 * max(0., dot(n, light)) + v.view.y * .12;
  let base = pow(paint, vec3f(2.2));
  let ray = normalize(vec3f(v.view.xy * .94, -1.));
  let reflected = reflect(ray, n);
  let sky = studio(reflected, roughness);
  let rim = pow(clamp(1. - dot(-ray, n), 0., 1.), 4.);
  let coat = (.013 + .56 * rim + .075 * line) * (1. - roughness);
  var color = (base * diffuse + sky * coat * (.55 + paint * .45)) * contact;
  var alpha = 1.;
  if (kind == STEEL || kind == METAL) {
    let sweep = .28 + .25 * sin((v.view.y - v.view.x * .42) * 24.);
    color = base * (.17 + sky * .67 + sweep + .06 * n.y) * contact + sky * rim * .23;
  }
  if (kind == VOXEL) {
    color = base * (.55 + .65 * max(0., dot(n, light))) + vec3f(.008, .01, .022);
  }
  if (kind == GLASS) {
    let borderUV = max(abs(uv.x - .5), abs(uv.y - .5));
    let edge = smoothstep(.392, .437, borderUV);
    let border = (.49 + .51 * line) * edge;
    let gleam = smoothstep(.92, .98, cos(6.8 * dot(reflected, vec3f(.92, 1.32, .18))));
    let bevel = 1. - smoothstep(.003, .017, abs(borderUV - .415));
    alpha = clamp(.54 + border * .46 + rim * .36 + .12 * gleam, 0., 1.);
    color = (base * (.34 + .26 * n.y + gleam * .36) + sky * (.073 + .41 * line + .35 * rim) + bevel * .28)
      * (1. - edge * .79 + line * .46) * contact;
  }

  let rgb = pow(max(color, vec3f(0.)), vec3f(1. / 2.2));
  let paper = vec3f(.975, .988, 1.) * (.95 + .05 * n.y) - (1. - contact) * .17;
  let blueprint = mix(paper, vec3f(.065, .248, .86), max(max(line, emblem), hole * .68));
  let t = frame.lens.w;
  alpha = mix(alpha, 1., t);
  return vec4f(mix(min(rgb, vec3f(1.)), blueprint, t) * alpha, alpha);
}
