import { bucketSize } from '../ranges/visible-ranges.js'

/** The application supplies struct Vertex. Each bucket points to the first span covering it. */
export function pulling(group: number) {
  return /* wgsl */ `
@group(${group}) @binding(0) var<storage, read> vertices: array<Vertex>;
@group(${group}) @binding(1) var<storage, read> indices: array<u32>;
@group(${group}) @binding(2) var<storage, read> ranges: array<u32>;

fn pullVertex(index: u32) -> Vertex {
  let buckets = (arrayLength(&indices) + ${bucketSize - 1}u) / ${bucketSize}u;
  var entry = ranges[buckets - 1u - index / ${bucketSize}u];
  for (var i = 0u; i < ${bucketSize}u; i++) {
    if (index < ranges[entry]) { break; }
    entry += 2u;
  }
  return vertices[indices[index + ranges[entry + 1u]]];
}
`
}
