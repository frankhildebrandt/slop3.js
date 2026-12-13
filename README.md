# slop3.js

Small ES modules for building and rendering 3D geometry, baking procedural materials and managing lights. Pick a task, import its subpath and keep your own camera, render loop and materials. Only modules under `three/` import Three.js.

## Install

```sh
npm install git+https://github.com/frankhildebrandt/slop3.js.git
```

Use Node.js 22.12+ and npm with Git. The Git install builds ESM and TypeScript declarations. Keep the resolved commit in your lockfile. For a prebuilt package, run `npm ci && npm pack` in a checkout and install the resulting tarball. No npm registry publication is required.

## Run the demos

In a checkout, start the Vite dev server from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Each module has an interactive demo with live counts, controls and a copyable TypeScript example. Start with **Voxel Surfaces** and turn off **Cull hidden faces** to see how the triangle count changes. Use the sidebar or the left and right arrow keys to switch demos. Append a module path such as `#three/batches` to the URL to open it directly.

Demos marked CPU use Canvas 2D, including Box Culling, Geometry Views, Sky Harmonics and Surface Geometry. Demos marked WebGPU require a WebGPU device and a secure context such as localhost or HTTPS. Vite watches both the app and the library sources. Run `npm run build:demo` to produce the standalone site in `demo/dist/`. The demo app stays out of the npm package.

## Find a recipe

```sh
npx --no-install slop3 list
npx --no-install slop3 show webgpu/batches
```

Both commands return JSON and work offline. The second includes a complete, type-checked example for that import, its dependencies, public runtime symbols and the contract for using them. Agents can read [agents.json](agents.json) directly. See [AGENTS.md](AGENTS.md) for a short integration workflow.

| Task | Import | Example |
| --- | --- | --- |
| Cull translated boxes with a WebGPU projection | `slop3.js/frustum` | [Frustum](examples/frustum.ts) |
| Compute bounds, area-weighted normals and box UVs | `slop3.js/geometry` | [Indexed triangles](examples/geometry.ts) |
| Connect elliptical rings or convex outlines | `slop3.js/geometry/loft` | [Vase and bevel](examples/geometry-loft.ts) |
| Bend a tube along a 3D path | `slop3.js/geometry/sweep` | [Bent tube](examples/geometry-sweep.ts) |
| Layer materials, bake maps and pack atlas tiles | `slop3.js/materials` | [Worn metal and strips](examples/materials.ts) |
| Make repeatable noise, veins and masks | `slop3.js/materials/patterns` | [Veined stone](examples/materials-patterns.ts) |
| Select one of 20 tileable PBR samplers | `slop3.js/materials/presets` | [Green marble](examples/materials-presets.ts) |
| Cache finished images in memory or IndexedDB | `slop3.js/materials/cache` | [Cached floor](examples/materials-cache.ts) |
| Crossfade a limited set of lights | `slop3.js/lighting/slots` | [LightSlots](examples/lighting-slots.ts) |
| Reuse contiguous ranges and plan visibility | `slop3.js/ranges` | [RangePool](examples/ranges.ts) |
| Build indexed cuboids with atlas UVs | `slop3.js/voxel/surfaces` | [SurfaceBuffer](examples/voxel-surfaces.ts) |
| Pack voxel attributes and generate matching WGSL | `slop3.js/voxel/vertices` | [VoxelVertices](examples/voxel-vertices.ts) |
| Cull and batch whole voxel sections on WebGPU | `slop3.js/voxel/sections` | [VoxelSections](examples/voxel-sections.ts) |
| Draw immutable meshes with vertex pulling | `slop3.js/webgpu/batches` | [MeshBatches](examples/webgpu-batches.ts) |
| Share a layout between typed CPU writes and WGSL | `slop3.js/webgpu/uniform-block` | [uniformLayout](examples/webgpu-uniform-block.ts) |
| Bind named textures and samplers with cached views | `slop3.js/webgpu/texture-bindings` | [TextureBindings](examples/webgpu-texture-bindings.ts) |
| Batch compatible Three.js meshes | `slop3.js/three/batches` | [IndexedPass](examples/three-batches.ts) |
| Refine Three.js visibility tests using cached world-space bounding boxes | `slop3.js/three/box-culling` | [BoxCulling](examples/three-box-culling.ts) |
| Prepare cached WebGPU views of packed Three.js geometry | `slop3.js/three/geometry-views` | [GeometryViews](examples/three-geometry-views.ts) |
| Insert native draws into an existing Three.js pass | `slop3.js/three/native-pass` | [installNativePass](examples/three-native-pass.ts) |
| Project a linear HDR cube map onto a Three.js light probe | `slop3.js/three/sky-harmonics` | [projectCubeFaces](examples/three-sky-harmonics.ts) |
| Reuse prepared WebGPU draws for static meshes sharing a node material | `slop3.js/three/static-draws` | [StaticDraws](examples/three-static-draws.ts) |
| Wrap a packed voxel surface as Three.js geometry without copying its arrays | `slop3.js/three/surface-geometry` | [SurfaceGeometry](examples/three-surface-geometry.ts) |
| Coalesce small Three.js uniform uploads | `slop3.js/three/uniform-uploads` | [batchUniformUploads](examples/three-uniform-uploads.ts) |
| Upload a tightly packed RGBA8 Data3DTexture to WebGPU in one write | `slop3.js/three/volume-uploads` | [batchVolumeUploads](examples/three-volume-uploads.ts) |

## Start on the CPU

```ts
import { RangePool } from 'slop3.js/ranges'

const slots = new RangePool(1024)
const span = slots.take(128)
if (span) {
  console.log(span.start, span.count)
  slots.release(span)
}
```

This works in Node and browsers. The package has no default aggregate import. A bundler can remove the other exports of the selected module.

## Build a shape from cross-sections

Use `loft` for horizontal elliptical rings, `loftContours` for matching convex outlines, and `sweep` for oriented ellipses along a path. All three run on the CPU without Three.js. Each returns a `MeshTemplate` with XYZ triples in `points` and four numbers per triangle in `triangles`. The first three numbers index points. The fourth selects a palette entry. The [tube example](examples/geometry-sweep.ts) separates the indices and palette IDs for rendering.

Keep adjacent sections in order. A ring or station with zero radii retains its vertices and forms a pointed end with some zero-area triangles. For texture coordinates, expand the triangles into XYZ corners and call `boxUvs` from `slop3.js/geometry`. Each face uses its dominant projection plane, so corners at a seam can have different UVs.

## Bake procedural materials

Choose a repeatable 2D surface without a canvas, renderer or GPU. For a file export, use the offline CLI on Node.js 24+.

```sh
npx --no-install slop3 bake marble --size 4096 --seed 42 --scale 2 --maps color,normal,orm,height --out ./marble
```

The CLI writes one PNG per map, prints a JSON manifest and refuses to overwrite existing files. Use `--size 2048x1024` for a rectangle. Each dimension accepts 1 to 16384 pixels. The defaults are 1024 square, seed 0, scale 1 and color, normal and ORM maps. The encoder processes 64 rows at a time.

For a programmatic bake, import only the factories and channels you need.

```ts
import { bakeMaterial, layer } from 'slop3.js/materials'
import { fbm, smooth } from 'slop3.js/materials/patterns'
import { granite, moss } from 'slop3.js/materials/presets'

const material = layer(granite({ seed: 41 }), moss({ seed: 42 }),
  (u, v) => smooth(.42, .6, fbm(u, v, 6, 43)))
const { color, normal, orm } = bakeMaterial(material, { width: 1024, maps: ['color', 'normal', 'orm'] })
```

| Family | Named factories |
| --- | --- |
| Ground | `sand`, `soil`, `moss`, `snow` |
| Stone | `granite`, `marble`, `slate`, `lava` |
| Masonry | `brick`, `terrazzo`, `ceramic` |
| Wood | `oak`, `bark`, `planks` |
| Textiles and hide | `linen`, `denim`, `leather` |
| Metal and water | `brushedSteel`, `copper`, `water` |

Factories take an integer `seed`, a positive integer repeat count `scale` and optional `dark` and `light` RGB palette endpoints. A custom sampler receives `(u, v, index)` at each texel center in row-major order from the top left. Return `color` in sRGB bytes, `height` and `roughness` in unit values. Optional channels are `metalness`, `occlusion`, `alpha`, `emission` and an RGB `emissionTint` in bytes. Use `imageLayer(imageData, { roughness: .3 }, 'decal')` to stamp a decoded RGBA image. Use `transform` for scale, offset and rotation in radians. Arbitrary rotations can break tiling.

| Requested maps | Bytes per pixel | Meaning |
| --- | ---: | --- |
| `color` | 4 | sRGB with straight alpha |
| `normal` | 4 | Tangent XYZ and opaque alpha. Default +Y up, or set `normalY: 'down'` |
| `orm` | 4 | Occlusion, roughness, metalness and opaque alpha |
| `emissive` | 4 | Emission times the tint or base color, opaque alpha, sRGB |
| `height`, `roughness`, `metalness`, `occlusion`, `alpha`, `emission` | 1 each | Linear scalar data |

Use `materialStrips` to upload or encode one strip before requesting the next. Full images and strips use wrapped central differences with matching strength per repeat. The sampler must be deterministic because strips can resample neighboring rows. A single 4096² RGBA map takes 64 MiB. For editable tiles, `paintSurface` retains float heights and byte color, roughness and emission. `writeAtlasTile` packs these into three RGBA atlases with repeating padding, per-tile emission tint and an optional minimum relief byte.

### Cache finished maps

`TextureCache` is an in-memory LRU with a byte budget. Share the returned maps read-only and copy them before transferring to workers if you still need the cached copy. `TextureStore` saves **one revision per namespace** in IndexedDB. Use a key containing the algorithm version, recipe, dimensions, seed, settings and requested channels. Validate the returned layout before use. Missing or blocked storage behaves like a miss. A failed save returns `false`.

For large maps, `compressPixels` and `expandPixels` use gzip via Compression Streams. Pass the exact expected byte count to the decoder and use a worker for compression. Cache the finished bytes when reusing an expensive bake. Keep GPU texture ownership and disposal in the renderer.

## Build a voxel mesh

Use the [step example](examples/voxel-surfaces.ts) to build a cuboid with a hidden bottom and a separate top texture. Supply the number of tiles per side, the unpadded tile size and the gutter on each side in pixels. Tile zero starts at the top left. Each face uses local UVs from the bottom left. Omit the atlas for one unpadded tile.

Pass the resulting surface to `VoxelVertices.pack` and its indices to `MeshBatches.upload`. When you only need geometry, stop at `SurfaceBuffer.pack()`. The returned arrays are independent of the builder and can be transferred from a worker.

For a world made of opaque sections, [VoxelSections](examples/voxel-sections.ts) combines the vertex format, frustum and page allocator. Keep one object per section with a local `surface` and aligned world-space `x, y, z`. Origins must fit −512 to 511 sections per axis. Pass the original column-major camera matrices to `draw` for full-precision culling. An optional `include` predicate can exclude sections before the frustum test. The first visible frame uploads geometry. An empty view returns `undefined` without calling `bind`. Submit each pass before another draw, removal or disposal. Call `remove(section)` before replacing a mesh or changing its origin. Call `dispose()` to release all pages.

## Share shader inputs

[uniformLayout](examples/webgpu-uniform-block.ts) declares column-major `mat4x4f` fields followed by `vec4f` fields in one WGSL struct. Use valid, distinct WGSL names with ASCII letters, digits and underscores. Include `layout.wgsl` once and size the uniform buffer with `layout.byteLength`. Each `layout.create()` allocates one independent CPU block. Update the named fields and pass `block.data` to `device.queue.writeBuffer`. The module itself needs no GPU.

[TextureBindings](examples/webgpu-texture-bindings.ts) generates a matching fragment shader declaration and bind group layout. Declare named channels in binding order. Pass the corresponding textures and samplers to `get` by name in any order.

| Kind | Resource |
| --- | --- |
| `2d`, `3d`, `cube` | Filterable float texture with matching view |
| `depth` | Two-dimensional depth texture, depth-only view |
| `unfilterable-float` | Two-dimensional float texture for direct loads |
| `sampler`, `comparison` | Regular or comparison sampler |

An optional fixed uniform buffer takes binding 0 and is visible in both shader stages. Supply its WGSL declaration yourself. The group index defaults to 0. Updating texture contents reuses the last bind group. Changing an input identity rebuilds the group and reuses unchanged views. Use `clear()` to drop cached references. The application owns all buffers and textures.

## Draw on WebGPU

The [two-triangle example](examples/webgpu-batches.ts) includes the WGSL shader, pipeline and command submission. Copy the example into your project, then use it with a configured canvas.

```ts
const scene = triangles(device, format)
const stats = scene.draw(context.getCurrentTexture().createView())
// stats.calls === 1, stats.triangles === 2
scene.dispose()
```

The vertex stride must match the storage layout of your WGSL `Vertex` including any padding. For voxels, supply `VoxelVertices.wgsl` before `MeshBatches.wgsl` and pass `VoxelVertices.byteStride` as `vertexStride`. Each page reuses its visibility table. Submit each camera's commands before drawing the next camera or freeing its meshes. Use opaque geometry because pages group draws by allocation.

## Integrate with Three.js

The box culling, surface geometry, geometry views and sky harmonics modules use public Three.js APIs and need no renderer to run. Use `new SurfaceGeometry(surface)` to share the typed arrays returned by `SurfaceBuffer.pack()`. When sharing packed geometry between WebGL and WebGPU, keep the original for WebGL and call `views.get(original)` for WebGPU. The cache tracks source disposal. Keep converted attributes immutable and dispose the cache at teardown.

The other Three.js modules require an initialized WebGPU renderer from `three@0.183.2` and access backend internals specific to r183. Keep one owner for each hook and release it before disposing the renderer. TypeScript projects without WebGPU globals can install `@webgpu/types` and include it in their compiler types. Three.js users also need the matching `@types/three`.

## Verify a change

```sh
npm ci
npm run check
npm pack --dry-run
```

The checks compile the recipes, test the catalog and renderer contracts, and build individual consumer bundles. The bundle check rejects unexpected imports in the standalone modules and verifies that individual imports exclude unused range utilities, cube faces and normal calculations. Tests use GPU doubles and compare the frustum against Three.js. Run the triangle example on a WebGPU device when changing the storage layout.

Extracted from [Browsercraft](https://github.com/frankhildebrandt/browsercraft). Distributed under the [MIT license](LICENSE).
