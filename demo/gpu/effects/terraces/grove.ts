export const grove = /* wgsl */ `
  @group(0) @binding(1) var heightMap: texture_2d<f32>;
  @group(0) @binding(2) var coverage: texture_2d<f32>;
  struct Tree { @builtin(position) clip: vec4f, @location(0) color: vec3f }

  @vertex fn mesh(@builtin(vertex_index) vertexID: u32, @builtin(instance_index) i: u32) -> Tree {
    let tile = vec2f(f32(i % 32u), f32(i / 32u)) * 2.;
    let cell = vec2i(tile + vec2f(hash(tile), hash(tile + .7)) * 2.);
    let origin = vec2f(cell) - 31.5;
    let data = textureLoad(heightMap, cell, 0);
    let h = data.r * 255.;
    let t = hash(origin);
    let scale = textureLoad(coverage, cell, 0).r;
    let height = select(0., (1.22 + 3. * t) * (.21 + .79 * scale), h > 3.5 && h < 13.5 && data.b > .32 && t > .27);
    let level = f32(vertexID / 15u);
    let k = vertexID % 3u;
    let j = f32(vertexID / 3u % 5u) + f32(k);
    let theta = j * 1.256637 + t;
    let radius = select(.268 - level * .051, .0, k == 2u);
    let y = level * .251 + select(0., .5, k == 2u);
    let p = vec3f(origin.x, h, origin.y) + vec3f(cos(theta)*radius, y, sin(theta)*radius) * height;
    let tint = mix(vec3f(.004,.053,.027), vec3f(.056,.36,.083), t * .44 + y * .66);
    let sun = .57 + .45 * cos(f32(vertexID / 3u) * 1.2566 + t - 2.2);
    return Tree(mapProjection(p), tint * sun);
  }

  @fragment fn fragment(s: Tree) -> @location(0) vec4f { return finish(film(s.color), s.clip.xy); }
`
