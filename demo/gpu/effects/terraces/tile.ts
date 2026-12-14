import { layers } from '../../../../examples/webgpu-terrain-blend.js'
import { relief } from '../../../../examples/webgpu-tangent-normal.js'

export const blocks = [...layers, ...relief, /* wgsl */ `
  @group(0) @binding(1) var heightMap: texture_2d<f32>;
  @group(0) @binding(2) var chart: texture_2d<f32>;
  @group(0) @binding(3) var coverage: texture_2d<f32>;
  @group(0) @binding(4) var tiles: texture_2d<f32>;
  @group(0) @binding(5) var linear: sampler;

  struct Block {
    @builtin(position) clip: vec4f,
    @location(0) p: vec3f, @location(1) n: vec3f, @location(2) info: vec4f, @location(3) geom: vec2f
  }

  @vertex fn mesh(@builtin(vertex_index) vertexID: u32, @builtin(instance_index) instance: u32) -> Block {
    let i = instance % 4096u;
    let cell = vec2i(i32(i % 64u), i32(i / 64u));
    let data = textureLoad(heightMap, cell, 0);
    let height = data.r * 255.;
    let face = vertexID / 6u;
    let uv = corner(vertexID) * .5 + .5;
    let normal = array<vec3f,5>(vec3f(0.,1.,0.),vec3f(-1.,0.,0.),vec3f(1.,0.,0.),
      vec3f(0.,0.,-1.),vec3f(0.,0.,1.))[face];
    let adjacent = cell + vec2i(normal.xz);
    let inside = all(adjacent >= vec2i(0)) && all(adjacent < vec2i(64));
    let base = select(-4., textureLoad(heightMap, clamp(adjacent, vec2i(0), vec2i(63)), 0).r * 255., inside);
    var xz = vec2f(cell) - 32. + uv;
    var y = height;
    if (face > 0u) {
      xz = vec2f(cell) - 31.5 + normal.xz * .5 + normal.zx * (uv.x - .5);
      y = mix(min(base,height), height, uv.y);
    }
    let p = vec3f(xz.x, y, xz.y);
    return Block(mapProjection(p), p, normal, vec4f(height,data.b,data.a,f32(instance / 4096u)), uv);
  }

  fn paintLayer(p: vec3f, height: f32, grain: f32, water: f32, side: bool) -> vec3f {
    let wave = sin(p.z * 6. + p.x * 3. - u.time * 3.2 + sin(p.x * 9.));
    let current = mix(vec3f(.002,.22,.29), vec3f(.03,.85,.83), .11 + .64 * grain + .17 * wave);
    var color = mix(vec3f(.075,.29,.073), vec3f(.64,.84,.12), grain * .98);
    if (height > 8.) { color = mix(color, vec3f(.19,.41,.13), .44); }
    if (height > 12.) { color = mix(vec3f(.12,.115,.125), vec3f(.57,.44,.28), grain); }
    if (height > 17.5) { color = mix(vec3f(.48,.61,.67), vec3f(1.,1.,.91), grain); }
    if (height < 3.5) { color = vec3f(.87,.61,.26); }
    if (water > .5) { color = current; }
    if (side && p.y < height - .67) {
      let stripe = sin(p.y * 3.21 + sin(p.z * .24 + p.x * .09) + grain);
      let rock = mix(vec3f(.067,.027,.032), vec3f(.59,.31,.11), .28 + .24 * stripe * u.knobs.z + .32 * grain);
      color = select(rock, current * .63, water > .5 && p.y > -.5);
    }
    if (p.y < -.5) { color *= .57; }
    if (p.y < -3.4) { color = vec3f(.03,.055,.062); }
    return color;
  }

  @fragment fn fragment(block: Block) -> @location(0) vec4f {
    let p = block.p;
    let coord = (p.xz + vec2f(32.)) / 64.;
    let edge = textureSampleLevel(coverage, linear, coord, 0.).r;
    let info = block.info;
    let g = mix(.5, info.y, u.knobs.z);
    let uv = select(p.xz, vec2f(p.x+p.z,p.y), block.n.y < .5);
    let ridges = sin(uv * vec2f(7., 9.) + g * 12.) + cos(uv.yx * 5.1);
    let normal = terrainNormal(p, block.n, uv, ridges * .31 * u.knobs.w, view());
    let light = max(dot(normal,normalize(vec3f(-.47,.83,.39))), 0.);
    let cell = floor(p.xz + 32.);
    let up = vec2i(clamp(cell + vec2f(1.,-1.),vec2f(0.),vec2f(63.)));
    let neighbor = textureLoad(heightMap, up, 0).r * 255.;
    let occlusion = 1. - .41 * smoothstep(0., 2., neighbor - p.y);
    let shade = (.42 + .81 * light) * mix(.78,1.,edge) * occlusion;
    let color = paintLayer(p, info.x, g, info.z, block.n.y < .5);
    let map = textureSampleLevel(chart, linear, coord, 0.).rgb * .59;
    var surface = mix(color, map, .47);
    if (info.w > .5) {
      surface = surveyBlend(color, p, vec3f(0.,24.,0.), 20. + u.knobs.y * 38., block.clip.xy,
        tiles, heightMap, chart, coverage, linear);
    }
    surface = mix(color, surface, block.n.y);
    let scan = exp(-abs(edge - .5) * 22.) * (.28 + block.n.y * .72);
    let grid = max(abs(block.geom.x - .5), abs(block.geom.y - .5));
    let tick = smoothstep(.43, .5, grid) * .032 * (1. - edge);
    let lit = surface * shade + vec3f(.43,1.,.47) * (scan * .67 + tick);
    return finish(film(lit), block.clip.xy);
  }
`].join('\n')
