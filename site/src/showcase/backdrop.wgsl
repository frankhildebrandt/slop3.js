@group(0) @binding(0) var<uniform> scene: Surface;
override columns: u32;
override rows: u32;

struct Swell {
  @builtin(position) position: vec4f,
  @location(0) grid: vec2f,
  @location(1) height: f32,
  @location(2) depth: f32,
}

@vertex fn vertex(@builtin(vertex_index) index: u32, @builtin(instance_index) row: u32) -> Swell {
  let uv = vec2f(f32(index / 2u) / f32(columns), f32(row + index % 2u) / f32(rows));
  let t = scene.phase.x;
  let distance = 1.54 - .76 * uv.y;
  let x = .65 + (uv.x - .65) * 1.56 / distance;
  let field = vec2f(uv.x * 19., uv.y * 9.);
  let heading = seaHeading(field, vec2f(.8, .6), vec2f(.4, 0.));
  let waves = seaPhases(heading, vec2f(t * .49, 1.5 - t * .34));
  let crest = seaCrest(waves, vec2f(1.));
  let slope = smoothstep(.2, 1.05, x);
  let ridge = .82 - slope * .73 + .075 * sin(x * 10.5 + .29 * t);
  let y = ridge + .68 * uv.y / distance - (.125 + slope * .14) * crest;
  let zoom = max(vec2f(1.), vec2f(scene.phase.y, 1. / scene.phase.y));
  let projected = (vec2f(x, y) - vec2f(.8, .5)) * zoom + vec2f(.8, .5);
  let clip = vec2f(projected.x, 1. - projected.y) * 2. - 1.;
  let density = scene.phase.y * scene.phase.z / scene.phase.w;
  return Swell(vec4f(clip * distance, .5, distance), field * vec2f(1.25 * density, 5.6), crest, uv.y);
}

@fragment fn pixel(wave: Swell) -> @location(0) vec4f {
  let p = wave.grid;
  let t = scene.phase.x;
  let delta = max(fwidth(p), vec2f(.0001));
  let axis = abs(fract(p + .5) - .5) / delta;
  let line = (1. - smoothstep(vec2f(.04), vec2f(1.1), axis)) * (1. - smoothstep(vec2f(.44), vec2f(.9), delta));
  let cell = floor(p + .5);
  let pulse = pow(.5 + .5 * cos(.62 * cell.x + .14 * cell.y - t * 1.3), 9.);
  let node = 1. - smoothstep(.7, 1.9 + pulse, length(axis));
  let glint = pow(.5 + .5 * sin(p.x * .43 - t * .8 + p.y * .12), 8.);
  let light = smoothstep(-.6, .95, wave.height);
  let depth = smoothstep(0., .23, wave.depth) * (1. - smoothstep(.54, 1., wave.depth));
  let ink = mix(vec3f(.27, .17, .98), vec3f(.04, .31, .96), smoothstep(.0, .41, light));
  let color = mix(ink, vec3f(.02, .85, 1.), light * light);
  let uv = wave.position.xy / scene.phase.zw;
  let center = vec2f(.8 - .08 * max(1., scene.phase.y), .96);
  let base = smoothstep(.09, .43, length((uv - center) * vec2f(scene.phase.z / scene.phase.w, 1.)));
  let alpha = depth * (.22 + .78 * base) * (.16 + .15 * light + .14 * line.x + .42 * line.y + .65 * pulse * node);
  let spark = (.85 + .15 * pulse) * node * smoothstep(.09, .56, pulse) + .85 * glint * line.y;
  let opacity = min(1., alpha);
  return vec4f(mix(color, vec3f(1.), min(1., spark)) * opacity, opacity);
}
