# Using slop3.js

1. Read `agents.json` or run `npx --no-install slop3 list` in the consuming project. In this checkout use `node bin/slop3.mjs list`.
2. Pick the smallest entry matching the task. Run `npx --no-install slop3 show <module>` to retrieve just that entry and its example. The short name `webgpu/batches` and the full specifier `slop3.js/webgpu/batches` are equivalent.
3. Copy the named import from the example. Use only public package subpaths. Check `requires` before choosing a runtime. The `three/` adapters and most `post/` passes use Three.js r183. The raw graphics, simulation, navigation and physics modules are independent of Three.js.
4. Follow the ownership rules in the returned contract. Type-check the consumer and test a second draw after visibility changes. Check cleanup after removing a mesh and recreating the view.

## Changing this package

Keep the source independent of game data. Use TypeScript with relative .js specifiers and English API comments. Keep setup inside explicit functions or constructors. Importing a module must work without device globals.

For a new public module, update package exports, the catalog and a working example together. Keep its runtime dependencies out of unrelated entry points. Run `npm run check` and inspect `npm pack --dry-run`. Report device tests separately from tests with a simulated GPU.

## Maintain the GitHub Pages site

Extend the Astro site in `site/` in the same change as **every new public module**. Add the matching interactive demo to `demo/catalog.ts`. The site builds its module list, TypeScript snippets, agent recipes and `llms.txt` from `agents.json` and the checked examples. Assign any new import root to a family in `site/src/catalog.ts` and give new families a landing page illustration. Keep the landing page and agent guide accurate when capabilities or requirements change.

Use the Node version in `.nvmrc`. Install the site dependencies with `npm ci --prefix site` after the root install. Run `npm run check:site` and verify that the module is discoverable from the landing page and that its snippet, demo and agent JSON work under `/slop3.js/`.

Build landing page illustrations from public slop3.js modules in `site/src/showcase/`. When a scene changes, regenerate its static fallbacks and social card with `npm run art:site`. Run `npm run test:site` after the site build to check interaction, reduced motion and device loss. Both commands need Chromium with WebGPU and WebGL 2. See the README for setup.

## Build a playable scene

Start with `simulation/step` for fixed ticks and `render/pacing` for presentation. Use seconds for the simulation. Keep action bindings and device ownership in the application. Pair `input/buttons` and `input/hold` with `input/canvas` for browser input. Dispose event handlers and exit owned pointer lock when leaving play.

Feed a synchronous clearance test to `physics/sweep` and use `physics/cells` for the broad phase. Keep one sweep and one `physics/impulse` per moving body. Sample `physics/airflow` after measuring clearance. For route finding use `navigation/walk` for equal steps or `navigation/weighted-path` with cumulative costs. Keep allowed terrain, speeds and agent goals in your project.

For a finite water simulation, map cells with `voxel/lattice`, let `voxel/liquid` wake nearby cells on writes and reserve free capacity using `voxel/displacement` before placing a block. Choose world limits and source rules in the consumer.

Use `audio/signal` and `audio/partials` for CPU synthesis. Keep one `audio/spectrum-curve` per sample rate to visualize PCM around a playback position and copy its result before the next read. Use `audio/fft` for custom analysis. Start Web Audio only after a gesture. Use `audio/mixer` for buses and `audio/samples` for overlapping clips. Namespace versioned caches in `audio/files` per application. Feed actual movement to `audio/footfalls` so walls suppress steps.

For music-driven animation, collect `audio/spectrum-track` curves at a fixed frame rate before rendering. It copies each frame. Keep beat markers in the application and map them with `audio/beat-grid`. Sample `animation/indexed-spin` in seconds for synchronized reels. Keep a flat XYZ buffer for `geometry/page-curl` and write each pose into a separate buffer.

For timed captions, sample `animation/cue-track` on the playback clock. Apply `animation/speed-track` only to the layers that change speed. Use `audio/level-bars` to fit a normalized envelope to the display. For `audio/loop-cut`, reserve pickup audio before the chosen start, allow headroom and listen to consecutive repeats.

For a sequence of image crops, sample `camera/shot-track` with the same playback clock as the captions. Use `smoothWindow` from `animation/interpolation` for a timed fade or pulse. For airborne sheets, call `animation/paper-flight` once per sheet and reuse its point function for the mesh.

For `animation/venetian-blind`, choose a smaller pitch for the stack than for hanging slats. Sample lift and tilt together. Measure all drops from the first pivot and apply each slat's own tilt.

For `animation/self-inking-stamp`, measure the die across the rotation axis and sample the press on the same timeline as its imprint. Drop and travel run down from the pad.

Sample `animation/zipper` in the same units as the teeth and fabric. Measure from the fixed end and mirror the lateral offset and angle for the second tape.

Use `animation/paper-strip` for streamers and ribbon printers. Reuse an XYZ pair per row. Hold travel at one until the cutter fires, then release toward two. Keep detached strips in their release frame.

Use `animation/tape-reels` for two equal hubs winding a strip. Supply the fraction of length transferred, choose the winding direction for each shaft and use travel for guide rollers. Get the tangent contacts from `geometry/belt-span`. To split a sheet, reuse one `geometry/torn-edge` profile for both pieces.

Sample `animation/wingbeat` at one cycle count across all joints. Change the span fraction along the wing and mirror the finished positions for the opposite side. Zero strength gives a flat wing.

Drive `animation/crt-power` from zero to one for shutdown and in reverse for startup. Keep the live picture and its afterglow on separate layers, both centered on the screen.

Sample `animation/split-flap` in card steps. Draw both fixed halves before the moving leaf. Use its visible half for a flat projection or its angle for a double-sided 3D card.

For a four-wheel rig, pass the ground heights at the front left, front right, rear left and rear right to `animation/chassis`. Apply roll about Z before pitch about X. Handle wheel contact, clearance and damping in the caller.

For planned steps, use one `animation/step-track` per foot. Supply the takeoff and landing in seconds, then sample both tracks at the same time. For a repeating gait, use `animation/stride`.

For Three.js, choose `post/webgpu-*` nodes for a `three/fullscreen-passes` chain or a dedicated WebGL 2 pass for a WebGL renderer. Keep depth, exposure and history local to the camera. Reset temporal state on cuts. Convert linear HDR to display color once. Dispose passes before releasing their inputs.

Portable exports offer the optional `slop3-source` condition for TypeScript source analysis without DOM or Node globals. Include the transitive sources in the package and run the portable test before adding an export to this group. Use the default compiled ESM in normal builds.

## Animate weather and light

Pair `render/sample-window` and `terrain/weather-grid` per camera. Advance the world revision on loads, evictions and edits. Switch mode when activating another channel. Apply shifts in order and upload only after a scan. Feed `animation/drift` absolute seconds. Seed `three/particle-quads` once. Rank `animation/cloud-decks` by `geometry/strip-distance` with `render/nearest` and share the vectors from `three/volume-box`.

Refit `terrain/border-strips` whenever a tile moves, loads or leaves. Use the nonempty strips to place a shared `three/ocean-plane`. Drive the water with `animation/sea-state` and locate the top liquid cell with `voxel/submersion`.

Give `lighting/emitters` a separate particle radius. Write `geometry/fire-motes` back to front. Before drawing `three/point-sprites`, mark edited attributes dirty and sync the active prefix. Use `lighting/packed-lights` to skip unchanged uploads. Always publish counts and decay.

Use `lighting/field-plan` with ordered column revisions. For one ordered worker, pair `render/residency` with `voxel/column-window`. Send only fresh snapshots and the spare from `render/exchange`. Keep the front attached until acceptance. On a lost packet clear sender residency and reset both the exchange and plan. See the weather and field guides in README.md.

## Stream voxel sections

Use `render/tile-order` for stable focus movement and `render/publication` for groups of edits. Pair one `render/snapshots` sender and receiver per ordered worker channel. Transfer only a packet's buffers. Drop both endpoints after a lost packet. Keep independent `voxel/packing` records inside `render/cache` for later reuse.

Read local XZ and absolute Y with `voxel/neighborhood`. Use `voxel/layers` for sparse edits and `voxel/skyline` to separate first paint from deferred work. Call `voxel/occlusion` before applying `voxel/face-mask` in mixed sections. Resolve boundary faces and partial materials explicitly. See `demo/gpu/effects/orbiter/model.ts`.

Pair `voxel/block-faces` with `voxel/water-vertices` and `voxel/water-mesh` for flowing cells. Give each section its own surface buffer. Share one `lighting/sky-cache` per immutable column with `lighting/mesh`. Use `terrain/mist-floor` to scan below trees. Keep all classifications and liquid levels in the application.

For Three.js, mount layers under `three/column`. Let `three/section-view` own drawable geometry and reapply any reflection masks on fallback. Pair `three/terrain-geometry` with `three/geometry-views` for WebGPU. Choose the attribute constructor and resource owner explicitly for `three/instance-storage`. Keep materials caller-owned unless their lifetime follows the last referencing geometry.

## Place vegetation and mesh sparse edits

Use `terrain/anchors` to select a site per cell and `terrain/grove` to group it with nearby instances sharing one model. Build that model with `geometry/canopy`. Pass each eight-float stream to `three/trees` with a local hub above the buried root. Keep the shared model and material until all batches are gone.

Append blade rows with `terrain/grass`. For Three.js r183 bind the resulting Float32Array using `three/blades`. Include the wind range in the bounding sphere and keep the array attached while rendering.

Queue the keys returned by `voxel/edits` using `render/jobs`. Remove retired tiles. Use neighbouring cells from the payload only for occlusion. Pass local visible faces to `voxel/greedy` and append quads and details with `voxel/atlas-mesh`. Only accept a result when `finish` returns its key. Recheck the camera before dispatching the next job.

## Stream a heightfield

Use `terrain/mesh` for an indexed draw or `terrain/surface-map` for aligned color and height samples. Mesh span counts two-step tiles. For `terrain/edges` use world units and keep the vertex lookup from the mesh. Sample in local XZ coordinates. Use `terrain/detail` to select cells, `terrain/ring` to identify neighbours, `terrain/blend` to interpolate and `terrain/skirts` to fill vertical gaps. Invalidate changed edges. Queue two cells around coverage edits in `terrain/tiles` and flush until caught up. See the terrain guide in README.md.

Use `three/regions` and `three/coverage` only with Three.js. Dispose grouped geometries together, keep the shared material alive as needed and upload coverage after batches of edits. Both adapters work without a renderer.

## Choose a light query

Use `voxel/ray` for a straight segment, `voxel/reach` for an incremental six-neighbour search and `lighting/visibility` for a bounded search for visible light spill. Reuse the latter two only while the origin and layout are stable. Keep gameplay inputs in the consumer.

Use `lighting/budget` on ranked sources and `lighting/clusters` on distant groups. Select the expensive lights separately from the sites in `voxel/scatter`. Project the old and new light ranges with `lighting/columns`. Pass linear RGB to `lighting/palette` and register every tone used by `lighting/voxel-field`.

For Three.js r183 use one `three/shadow-focus` per directional shadow map and one `three/capture` schedule per offscreen camera. Time and update intervals use seconds. Record the cost in milliseconds only after a successful draw.

## Follow a route or assemble a model

Use `geometry/path` to measure planar points, `animation/travel` for one speed profile and `animation/stop-cycle` for repeating station times. Distances are in world units and times in seconds. Negative elapsed time means stopped. Keep the same departure clock for all cars and offset each car by track distance.

For parallel tracks use `geometry/offset-curve` with a Y-up curve and nonzero horizontal tangents. Use `geometry/chamfer` for capped solids. In Three.js, connect points with `three/spans` and transfer temporary parts to `three/assembly`. Bake model-space transforms first. The assembly disposes input geometries and leaves materials to the caller.

Use `geometry/billboards` for indexed sprite corners and animation phases. Simulate mutable particles in seconds with `animation/particles`. For instanced solids pass the live array including empty frames to `three/particle-instances`. Bound the pool by the mesh capacity. Dispose the mesh and its resources on teardown.

## Animate a camera or character

Use `camera/tracking` for a Y-up aim in radians and `camera/boom` with the caller's clearance test for a chase view. Keep each track and boom per camera. Apply `camera/shake` to the final view and keep the original pose. For repeated motion, `animation/stride` takes turns, `animation/blink` takes seconds and `animation/slider-crank` takes radians. Solve lengths in consistent units with `animation/two-bone`.

Use `animation/quadruped` for a Y-up rig facing negative Z. Supply radians and gait 0 to 2. Each sample overwrites the last pose. For a mirrored pair of oars, configure `animation/rowing` once and pass turns and side ±1.

## Fit a surface

Use `geometry/clip` for convex cuts and `geometry/subdivide` for bounded refinement. Pass XYZ first, then linear channels. For static Three.js meshes use the callback in `three/reshape` and dispose both geometries separately. Feed `three/bind-bounds` measurements into `geometry/silhouette` to fit around a morphed skin. Recreate the sampler after changing the morphs.

For textured rings use `geometry/tube`. Pass the returned seam pairs, linear colors and four influences per vertex to `three/skin-geometry`. Call `bindSkeleton` from `three/skeleton` once per new mesh. Pass absolute mesh-local centers and list parents first. Refresh only exclusively owned skeletons when reusing pooled meshes.

## Build a painted mesh

Use `geometry/iris` for a camera diaphragm. Supply an opening as a radius fraction. Reuse indices across partial openings for a fixed blade count and refresh them when entering or leaving a fully closed or open pose.

For a template from `geometry/loft` or `geometry/sweep`, pass linear swatches to `geometry/sculpt`. Add `surfaceCavity` from `geometry/cavity` only when needed. Supply stride 4 when sampling a palette mesh directly. Import individual factories from `materials/finishes` and share each baked tile. `three/detail-textures` creates two maps backed by the caller’s bytes.

Use `three/morph-targets` before creating meshes. For a pinned cloth panel, call `hemOffsets` from `animation/drape` with a consistent width, pin height and drop. Use zero epsilon to preserve channel order. Give each mesh a separate Drape that writes only its first two influences.

The `webgl/color-remap` and `webgl/face-markings` helpers take the same coordinates and pigment inputs as their WebGPU equivalents. Preserve the horizontal sign for one-sided paint. Multiply the diffuse color by `s3CavityPaint` and add `s3StrandSheen` to direct highlights. Keep the normal and all directions in one coordinate space.

## Support WebGPU and WebGL 2

Start with `slop3 show render/backend`. Keep the scene and quality settings common. Select `performance` to prefer WebGPU or `fallback` to skip it. Pass a fresh canvas to each backend, listen for device loss, register cleanup on the session signal and check it after awaits. Recreate WebGL resources after context restoration. Test both modes, loss during a paused frame and the case where both APIs are unavailable.

For WGSL compositions, install `naga-wasm@31.1.0` as a development dependency and run `slop3 glsl material.wgsl --vertex vs --fragment fs` during the build. Pass its JSON to `webgl/program`. Use group 0, std140-compatible uniforms, `--offscreen` for intermediate passes and `--levels sky=7` for known mip counts. Keep the compiler out of runtime imports. See README for conversion limits. In this checkout rerun `npm run shaders` after changing WGSL, GLSL or pass order.

All 82 gallery scenes run on either API. For a fullscreen GLSL composition, see `tools/compile-wgsl.mjs` and `demo/gpu/effects/translated.ts`. Reuse the 64-byte control layout and preserve intermediate texture orientation and depth in alpha. Download the translated WGSL from a GLSL effect preview on WebGPU. The public recipe still lists the original GLSL sources. Check both APIs with `npm run test:site` after the site build.

Use `webgl/batches` or `voxel/webgl-sections` for fixed-capacity indexed storage. Keep the same [0,w] camera projection for voxel culling. Resolve color-only WebGL MSAA with `webgl/multisample`. Interpret WebGPU-specific adapter counters only on WebGPU.

## Compose WebGL 2 effects

Choose `webgl/` for GLSL ES 3.00 fragments. Use `webgpu/` for WGSL. Compile with highp float, supply the version line first and keep the context, uniforms and textures in the caller. Import only needed exports. Join the checked source arrays in order, deduplicating identical strings. Include `skyNoiseGlsl` once before the night sky functions, ink print, bolt, wet ground or rain impacts, and `lensHashGlsl` once before lens drops or frost. See `demo/gl/`.

For `webgl/crt-raster`, pack the four channels from `animation/crt-power` into one uniform. Sample the source at the compressed coordinates, then shade with the original screen coordinates so the scan lines stay fixed to the glass.

For a music visual, drive `webgl/spectral-tunnel` with a band per ring and blend `webgl/soap-film` in linear light. Use `webgl/ink-print` on a display RGB texture. Give `webgl/signal-tear` a source frame number so re-rendering a frame preserves the same offsets.

For volumetric clouds, use one 64³ R8 noise texture with linear repeating samples. Apply haze after the march. For voxel light, use clamped RGBA8 and cell-centered coordinates. See `demo/gl/volume.ts`. Share the same coverage noise across mesh transitions. Keep weather wrapping in eye-relative space and bounce hail in world space.

With an existing Three.js WebGLRenderer, use `three/shader-feature` for composable material switches and `three/screen-pass` for drawing full-screen effects. Use `three/temporal-value` with a half-float target per history slot. Rebind the measurement after each successful update. The caller chooses the next render target.

For a height map, include `heightfieldGlsl` once before slopes or terrain shadows. Append `heightNormalGlsl` to `heightSlopeGlsl` for unit normals. Pass the same base and spacing to both. See `demo/gl/ridge.ts` for snow. For atlas relief, share `tangentFrameGlsl` between parallax and normals. Keep the unshifted UV for derivatives. Compose `microDetailGlsl` before `surfaceDetailGlsl(layout)`. See `demo/gl/compass.ts`. For fireflies, share the swarm positions, pulse and clock between motion and lighting, as in `demo/gl/lotus.ts`.

For crossing swells, use the same `seaPhasesGlsl` and wave parameters in both stages. Append `seaSlopeGlsl` only in fragments. Keep depth in world units. Use positive immersion for the underwater view, the distance along the ray for transmission and a vertical water column for absorption. `demo/gl/mantas.ts` shows the view from below and `demo/gl/tides.ts` uses a red depth chart.

Choose `webgl/planar-reflection` for a separate reflected camera and `webgl/screen-reflections` to trace existing color and linear view distance. For tracing, write positive view distance into alpha. Use a single-level floating-point buffer for HDR or distances above one, disable history after cuts and resize, and cache one trace per fragment across materials sharing a surface. See `demo/gl/metro.ts`.

Some examples export separate arrays for different passes. For `webgl/light-shafts`, render `occlusion` into a separate mask and sample it with `rays`. For `webgl/lens-ghosts`, feed `highlights` to `reflections` or the streak pass. For `webgl/fire-particles`, use `fireParticleGlsl` for motion and `fireColorGlsl` for a point sprite. The library creates no render targets.

For perspective depth, include `viewDepthGlsl` once. Share the current projection and inverse. Sample red by default or set `S3_DEPTH_ALPHA` before inclusion. Pair `webgl/depth-normals` with `contact-shadows` or `indirect-light`. For `volumetric-light`, supply a visibility function before the march when shadows matter. See `demo/gl/vault.ts`.

For antialiasing use `webgl/temporal-resolve` with separate current and previous targets, then `motion-blur`. Invalidate history after a cut or resize. Use `previousViewProjection * cameraWorld` for reprojection. See `demo/gl/rush.ts`. For a lens, combine `autofocus`, `depth-of-field` and `auto-exposure` as in `demo/gl/morpho.ts`. Keep the focal distance positive. Reduce both metering channels in floating point before adaptation.

Keep derivative calls in uniform fragment control flow. Feed continuous coordinates to the wave and rain functions. Read and write separate images for filtered lens effects and sharpening. Use linear RGB for white balance and dim-light vision, display RGB for film stock and grain. Verify control changes after a resize and a context restore. The site test compiles all GLSL examples and reads GPU results before display quantization.

## Compose WebGPU effects

Use the WGSL fragments from the smallest matching `webgpu/` recipe. Include `skyNoiseWgsl` once when combining aurora, moon, starfield or veils. The starfield source contains `skyCellsWgsl`, so add the latter only for veils without starfield. Keep cloud fields, samplers, depth and color textures under the caller's ownership. The scene compositions in `demo/gpu/effects/` use the same checked examples as the inline previews. For a single field use `swellSampler` from `slop3.js/webgpu/ocean-waves`. Use `animation/wind-frame` and `animation/buoyancy` for turning wind and mirrored water. Share the direction, phase and offsets with `webgpu/ocean-grid`.

For grass, fog and particles, match the grid dimensions and channel layout in the individual recipes. Share the same swarm cells between weather particles and firefly lighting. Include `tileTintWgsl` once when sampling atlas tiles. Pass tile geometry explicitly.

Use `lighting/voxel-field` for the CPU flood and `webgpu/light-volume` to sample its RGBA texture. Reuse the same field and replace its aligned buffer after a worker transfer. Batch residency changes with `voxel/coverage` and use the filtered edge channel in `webgpu/terrain-blend`. Evaluate implicit samples and `webgpu/tangent-normal` before calling a function that can discard.

For screen-space passes, keep color linear, use single-sample WebGPU depth and supply matching camera matrices. Read the previous color and exposure from separate textures, swap after submission and reset both histories on camera cuts and resize. See `demo/gpu/effects/velocity.ts`. Choose the default standalone lens functions unless you already provide the shared variables for the inline forms.

Choose individual exports from `webgpu/film-stock`. Apply white balance and night vision in linear space, then tone map before display grading, sharpening and grain. Use `webgpu/solar-disc` with an inner radius smaller than the outer radius. For different water materials, pass the specular lobe to `waterGlint` and use `glintTint` for the highlight color.

## Generate a material

Use `npx --no-install slop3 show materials/presets` for the available factories. To bake images directly on Node.js 24+, run `npx --no-install slop3 bake marble --size 2048 --seed 42 --maps color,normal,orm,height --out ./marble`. Use a fresh output path. Read the JSON manifest for the output files. Only color and emissive are sRGB. For custom masks, decals or partial uploads read `slop3 show materials`. Include every recipe input and the version in cache keys.
