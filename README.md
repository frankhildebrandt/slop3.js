# slop3.js

Small TypeScript modules for 3D rendering, procedural worlds, physics, input, navigation and sound. Import a single task by its public subpath. Keep your own loop, scene and game rules. Only the adapters under `three/` and the Three.js passes under `post/` need Three.js r183.

[Website](https://frankhildebrandt.github.io/slop3.js/) · [WebGL 2 and WebGPU scenes](https://frankhildebrandt.github.io/slop3.js/#scenes) · [Module catalog](https://frankhildebrandt.github.io/slop3.js/modules/) · [TypeScript snippets](https://frankhildebrandt.github.io/slop3.js/snippets/) · [Agent guide](https://frankhildebrandt.github.io/slop3.js/agents/)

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

Open the local URL printed by Vite. Each module has an interactive demo with live counts, controls and a copyable TypeScript example. Start with **Voxel Surfaces** and turn off **Cull hidden faces** to see how the triangle count changes. Drag to orbit. Use **Expand view** to zoom with the wheel. In the embedded view the wheel scrolls the page. Press Escape to return to the same position. Use the sidebar or the left and right arrow keys to switch demos. Append a module path such as `#three/batches` to the URL to open it directly.

The badge names the API used by the recipe. The status beside the mode selector names the renderer running the preview. CPU examples use Canvas 2D. The 71 dual-renderer GLSL effects have WebGPU previews. Examples that exercise the WebGL 2 API or a WebGL-only render target directly keep that API. The WebGPU recipes can fall back to WebGL 2 for the visual preview. The source panel always shows the original import. Audio examples draw their signal or timing on the CPU. Press **Listen** to play a short sample and **Stop** to close the audio context. WebGPU needs a secure context such as localhost or HTTPS.

**Performance** starts with WebGPU at full quality and switches to WebGL 2 if the adapter, device or drawing surface fails. **Fallback** uses WebGL 2 directly. The website remembers the choice locally when possible. **WebGL 2 · Auto** means Performance is still selected. Press Performance again to retry. If neither API starts, the website keeps its still images and example code available.

- In **Boom** (`#camera/boom`), slide the wall toward the camera, then pull it away to see the arm recover.
- In **Two Bone** (`#animation/two-bone`), shorten the links until the end can no longer reach the red target.
- In **Spring** (`#animation/spring`), change the damping while the target alternates. At critical damping the block settles without oscillating.
- In **Rounded Box** (`#geometry/rounded-box`), drag the radius from zero to half the edge length to turn a cube into a sphere. Toggle the wireframe to inspect the bevel geometry.
- In **Geometry** (`#geometry`), enable **Box UVs** to project a checkerboard onto the wave. In **Loft** (`#geometry/loft`), toggle **Contours** to compare open rings with a closed solid.
- In **Uniform Block** (`#webgpu/uniform-block`), change the tint or translation to highlight the affected floats and read their byte offsets. This runs on the CPU.
- In **Texture Bindings** (`#webgpu/texture-bindings`), change **Repeats** to upload pixels to the same texture. Switch **Warm tile** or **Linear filter** to create a new bind group.
- In **Render Pipelines** (`#webgpu/render-pipelines`), try both palettes with and without **4× MSAA**. Returning to any combination reuses the corresponding pipeline.
- In **Directional Shadows** (`#three/directional-shadows`), move the sun, then change the filter radius. The receiver updates without redrawing the depth map.
- In **Fullscreen Passes** (`#three/fullscreen-passes`), pause the animation to isolate the effect of shifting the red and blue channels.
- In **Sky Probe** (`#three/sky-probe`), freeze the sky and change the roughness of the center surface.
- In **Planar Reflection** (`#three/planar-reflection`), move the camera around the crystals. Watch the mirror height follow the eye height across the plane.
- In **Temporal Camera** (`#three/temporal-camera`), pan the view and pick a sample. Enable **Reproject** to align the two outlines and measure the residual drift in pixels.
- In **Voxel Sections** (`#voxel/sections`), enable **Section colors** and zoom in. The counters show how many triangles were submitted and how many were culled.

Vite watches both the app and the library sources. Re-run `npm run shaders` to regenerate the WebGL programs after editing a WGSL recipe or its pass order. Run `npm run build:demo` to produce the standalone site in `demo/dist/`. The demo app stays out of the npm package.

## Run the website

Use Node.js 24 and run these commands from the repository root. The Astro project has its own lockfile.

```sh
npm ci
npm ci --prefix site
npm run dev:site
```

Open the Astro URL with the `/slop3.js/` path. Each snippet loads its own interactive preview directly next to the checked example. Controls, camera reset, expansion and pause work in place. The standalone demo browser uses a separate production build. Run `npm run dev` to work on that browser with hot reload.

Run `npm run check:site` to type-check the site, build it and verify every snippet, example and agent recipe. Use `npm run preview:site` to serve the generated `site/dist/` locally. The Pages workflow builds and deploys the same directory on pushes to `main`.

### Animate and rebuild the illustrations

The [landing page scenes](site/src/showcase/) use slop3.js geometry, voxel surfaces, procedural textures, WebGL 2 and native WebGPU. The cube has 27 independent parts. Drag it or use the arrow keys to rotate, press Home to reset and switch between Solid, Exploded and Blueprint. The [hero background](site/src/showcase/backdrop.ts) uses the [ocean wave phases](src/webgpu/ocean-waves.ts) to displace a grid of triangle strips on the same device as the cube. Scrolling shifts the wave phase. Pause controls cover the background, the cube, the ten family illustrations and all 82 scenes. Reduced motion starts paused. Scenes load on approach and stop drawing outside the viewport. All scenes share one WebGPU device with the hero and models in Performance mode. All run on WebGL 2 in Fallback. Distant chapters release their graphics resources as you scroll and preserve their camera, clock and controls. WebGL cards also release their contexts. The site rebuilds visible views on context restore.

The [scene index](https://frankhildebrandt.github.io/slop3.js/#scenes) connects 277 modules in 82 compositions. The [57 WGSL compositions](demo/gpu/effects/) and [25 GLSL compositions](demo/gl/) use the same public module APIs as the interactive snippets. Choose a module below the view to open its source alongside a running example. Both graphics backends put the selected control first. CPU previews isolate the inputs so you can inspect a mask, a camera sweep or the joints of a walking rig without a GPU device.

| Scene | Try this |
| --- | --- |
| [Ridge Rider](https://frankhildebrandt.github.io/slop3.js/#scene-uplift) | Bank above the ridge. Adjust pressure on the wings as the air rises over the rocks. |
| [Glass Harmonics](https://frankhildebrandt.github.io/slop3.js/#scene-resonator) | Retune the organ. Each sliding ring traces a different note in a silent bank of pipes. |
| [Last Cabin](https://frankhildebrandt.github.io/slop3.js/#scene-funicular) | Follow the red cable car across the pass as the suspension cable sags. |
| [Lost Bearings](https://frankhildebrandt.github.io/slop3.js/#scene-cartographer) | Change the compass course of a small ship and watch the dashed route turn on the chart. |
| [Waterworks](https://frankhildebrandt.github.io/slop3.js/#scene-sluice) | Lift the gate between two reservoirs and let water flow through the opening. |
| [Clover Crossing](https://frankhildebrandt.github.io/slop3.js/#scene-hare) | Guide a hare along the shortest walkable route and over the last high step. |
| [Midnight Express](https://frankhildebrandt.github.io/slop3.js/#scene-boxcar) | Ride a railcar around a curve on an elevated railway. |
| [Into the Abyss](https://frankhildebrandt.github.io/slop3.js/#scene-angler) | Move the attention of an anglerfish between the swimmers it can see. |
| [One Small Step](https://frankhildebrandt.github.io/slop3.js/#scene-moonwalk) | Sweep a walking rig through a full stride. The forward hand keeps its grip on the flagpole. |
| [Stormwatch](https://frankhildebrandt.github.io/slop3.js/#scene-headland) | Change a passing rain shower to snow beside a working lighthouse. |
| [The Last Seal](https://frankhildebrandt.github.io/slop3.js/#scene-tumbler) | Hold the dial to charge the locks and slide the eight seals out of the way. |
| [Crystal Vault](https://frankhildebrandt.github.io/slop3.js/#scene-hollow) | Carve a vaulted chamber above an underground river and change the spacing between two crystal beds. |
| [Cloud Courier](https://frankhildebrandt.github.io/slop3.js/#scene-courier) | Bank a mail plane over a sea of clouds and draw a ribbon of sunlight along its route. |
| [Rain Check](https://frankhildebrandt.github.io/slop3.js/#scene-puddles) | Turn the wind under a duckling’s umbrella and watch rain gather on the pavement. |
| [Whale Song](https://frankhildebrandt.github.io/slop3.js/#scene-breach) | Follow a humpback through the surface and adjust the swell and light on the water. |
| [Mothlight](https://frankhildebrandt.github.io/slop3.js/#scene-lamplight) | Guide luminous moths around a brass lantern and trim the flame. |
| [Amethyst Express](https://frankhildebrandt.github.io/slop3.js/#scene-driftmine) | Ride the rails through a crystal seam and light up the next stretch of tunnel. |
| [Pocket Orbit](https://frankhildebrandt.github.io/slop3.js/#scene-orbiter) | Assemble a voxel explorer in orbit and vary the eclipse behind its visor. |
| [Opal Springs](https://frankhildebrandt.github.io/slop3.js/#scene-cenote) | Raise limestone terraces and follow a sheet of water as it spills between pools. |
| [Gilded Current](https://frankhildebrandt.github.io/slop3.js/#scene-koi) | Send a ripple across a ceramic pond. Pull its glazed tiles apart and assemble the two fish again. |
| [Path of Fireflies](https://frankhildebrandt.github.io/slop3.js/#scene-cypress) | Move through a corridor of lanterns as mist and fireflies gather below the trees. |
| [Pulse Array](https://frankhildebrandt.github.io/slop3.js/#scene-prism) | Twist a stack of prisms above its reflection. Change the pitch and the spectrum. |
| [Amber Atoll](https://frankhildebrandt.github.io/slop3.js/#scene-atoll) | Lean a grove of palms over a lagoon as a sailboat crosses the sunset. |
| [Monarch Meadow](https://frankhildebrandt.github.io/slop3.js/#scene-monarch) | Stir the blades and flowers beneath a butterfly and watch each stem bend at its root. |
| [Skybound Citadel](https://frankhildebrandt.github.io/slop3.js/#scene-citadel) | Assemble an island tile by tile, from the rocky foundation to the flags on the towers. |
| [Petals on the Peak](https://frankhildebrandt.github.io/slop3.js/#scene-sakura) | Raise an island from its reflection and move the snow line while cherry petals drift across the lake. |
| [The Silk Falls](https://frankhildebrandt.github.io/slop3.js/#scene-ravine) | Stretch the falls above a red suspension bridge. Change the distant peaks and see the blended foothills follow. |
| [Abyss Survey](https://frankhildebrandt.github.io/slop3.js/#scene-sonar) | Pilot a submarine over a depth chart. Expand the survey radius and inspect the ring around the detailed soundings. |
| [The Astral Vault](https://frankhildebrandt.github.io/slop3.js/#scene-orrery) | Sweep a golden beam through a suspended maze. Walls stop the beam. A separate flood follows open passages and powers the lamps. |
| [Mooncap Grove](https://frankhildebrandt.github.io/slop3.js/#scene-mooncap) | Wake the fireflies. Each swarm starts on the moss, while a fixed set of lights illuminates the ground. |
| [Electric Harbor](https://frankhildebrandt.github.io/slop3.js/#scene-neonport) | Move the train past the towers. Only blocks within reach pick up its warm reflection. The skyline groups distant rooftop beacons. |
| [Glacier Express](https://frankhildebrandt.github.io/slop3.js/#scene-viaduct) | Scrub the trip across the viaduct. Each car samples a different point and tangent along the same track. |
| [The Cloud Clipper](https://frankhildebrandt.github.io/slop3.js/#scene-aether) | Turn the airship to inspect the paired rails around the chamfered cabin and the spinning propellers. |
| [Phoenix Rising](https://frankhildebrandt.github.io/slop3.js/#scene-firebird) | Unfold the wings against an eclipse. Each ember uses a staggered quad and a reusable particle slot. |
| [Crown of Dawn](https://frankhildebrandt.github.io/slop3.js/#scene-sunstag) | Scroll from a walk to a canter. The stag updates four pairs of moving joints on a single static mesh. |
| [Jade Passage](https://frankhildebrandt.github.io/slop3.js/#scene-skiff) | Change the strength of the stroke. Follow the blade into the water and back through its reflection. |
| [Star Lantern](https://frankhildebrandt.github.io/slop3.js/#scene-filigree) | Rotate the brass shade to see the glass through real cuts in the curved panels. |
| [Foxfire](https://frankhildebrandt.github.io/slop3.js/#scene-emberfox) | Change fur pigment and try all seven cheek markings under a harvest moon. |
| [Sapphire fan](https://frankhildebrandt.github.io/slop3.js/#scene-peacock) | Open five rows of feathers and move the specular band across the fan. |
| [Sun standard](https://frankhildebrandt.github.io/slop3.js/#scene-standard) | Catch the wind in woven fabric and vary the patina on its embossed sun. |
| [Wind carp](https://frankhildebrandt.github.io/slop3.js/#scene-windfish) | Lift three carp streamers over rolling clouds. Move the sun through a pearl veil. |
| [Icebreaker](https://frankhildebrandt.github.io/slop3.js/#scene-icebreaker) | Build up a snowstorm and sweep the searchlight over the ice. |
| [Ember shrine](https://frankhildebrandt.github.io/slop3.js/#scene-pagoda) | Light the stone stairs and the glowing windows of a hilltop shrine. |
| [Alpenglow](https://frankhildebrandt.github.io/slop3.js/#scene-ridge) | Fly past a snow line at sunrise. Move the sun to see shadows cross the valley. |
| [True north](https://frankhildebrandt.github.io/slop3.js/#scene-compass) | Change the enamel and follow the glint across the engraved compass rose. |
| [Night bloom](https://frankhildebrandt.github.io/slop3.js/#scene-lotus) | Follow a swarm across a misty pond and open the lotus petals. |
| [Blue morpho](https://frankhildebrandt.github.io/slop3.js/#scene-morpho) | Scroll from the forest to the scales on the butterfly’s wings and the pollen below. |
| [Photon run](https://frankhildebrandt.github.io/slop3.js/#scene-rush) | Accelerate through the gates. Change the shutter and history controls in the examples to isolate the two filters. |
| [Sun vault](https://frankhildebrandt.github.io/slop3.js/#scene-vault) | Turn the brass rings in a shaft of sunlight. Follow the light from the rose window to the tiles. |
| [Deep sky](https://frankhildebrandt.github.io/slop3.js/#scene-observatory) | Watch the aurora unfold and change the phase of the moon above the observatory. |
| [First ascent](https://frankhildebrandt.github.io/slop3.js/#scene-highpass) | Bring the cable car into focus as the viewpoint moves past the ridge. |
| [Totality](https://frankhildebrandt.github.io/slop3.js/#scene-solstice) | Scroll from clear sunlight to totality above the sand dunes. |
| [Glow meadow](https://frankhildebrandt.github.io/slop3.js/#scene-meadow) | Dim the fireflies to see their glow leave the grass. |
| [Brass & cobalt](https://frankhildebrandt.github.io/slop3.js/#scene-clockwork) | Change the knee lift and watch the connecting rods turn with each step. |
| [Storm signal](https://frankhildebrandt.github.io/slop3.js/#scene-breakwater) | Bring out two rainbows over a stormy sea while the lighthouse sweeps the coast. |
| [Inside the geode](https://frankhildebrandt.github.io/slop3.js/#scene-geode) | Move the lantern boundary through the cavern and its reflected crystals. |
| [Polar night](https://frankhildebrandt.github.io/slop3.js/#scene-polar) | Change the violet tint in the aurora and its reflection. |
| [Paper voyage](https://frankhildebrandt.github.io/slop3.js/#scene-paperboat) | Add rain to the pond and watch sunlight refract below a folded paper boat. |
| [Side B](https://frankhildebrandt.github.io/slop3.js/#scene-vinyl) | Scroll between four film stocks and compare the grooves on the record. |
| [Trade winds](https://frankhildebrandt.github.io/slop3.js/#scene-regatta) | Change the swell and follow the roll of the boats above the reef. |
| [Caldera](https://frankhildebrandt.github.io/slop3.js/#scene-caldera) | Scroll to move the sun across a height field lit by lava. |
| [Heart of fire](https://frankhildebrandt.github.io/slop3.js/#scene-forge) | Lower the flame and inspect the stone relief in the brazier. |
| [Candy chrome](https://frankhildebrandt.github.io/slop3.js/#scene-sugar) | Scroll through four film stocks on a red enamel gumball machine. |
| [Above the storm](https://frankhildebrandt.github.io/slop3.js/#scene-jetstream) | Raise the sun over the cloud layer and change the ice on the window. |
| [Living atlas](https://frankhildebrandt.github.io/slop3.js/#scene-terraces) | Expand the survey circle and watch the topographic map gain trees and relief. |
| [Beneath the lilies](https://frankhildebrandt.github.io/slop3.js/#scene-tidepool) | Follow the koi as refraction shifts their apparent position. |
| [After midnight](https://frankhildebrandt.github.io/slop3.js/#scene-district) | Let the pavement dry and watch the neon reflections recede. |
| [After the storm](https://frankhildebrandt.github.io/slop3.js/#scene-ocean) | Scroll from a halo around the sun to the double rainbow opposite it. |
| [Sunken city](https://frankhildebrandt.github.io/slop3.js/#scene-ruins) | Dive below a stone arch and change the underwater caustics. |
| [Balloon valley](https://frankhildebrandt.github.io/slop3.js/#scene-aerostat) | Frost the window while the balloons rise into a 22-degree solar halo. |
| [Gilded porcelain](https://frankhildebrandt.github.io/slop3.js/#scene-porcelain) | Scroll to reveal the gold seams, then adjust the glaze in the color example. |
| [The atrium](https://frankhildebrandt.github.io/slop3.js/#scene-atrium) | Replace the tiled mosaic with plain stone and compare the indirect light. |
| [Light speed](https://frankhildebrandt.github.io/slop3.js/#scene-velocity) | Scroll to roll the camera and lengthen the light trails. |

Each scene has the same scroll distance. On short screens and with reduced motion, scenes flow with the page. Manual slider input takes priority. The reset arrow resumes scroll control during playback and restores the default value when paused. Use the up and down arrows to step between scenes or the scene number to return to the index. After opening a module, use the browser’s Back button to return to the same point in the scene with your slider setting intact.

The checked-in thumbnails and posters keep the views usable when JavaScript or a graphics backend is unavailable. Small portrait screens get a separate render from the same scene camera. To regenerate the background, model, landscape and GPU preview posters and the social card, install the Playwright browser once and run the export on a machine with WebGPU and WebGL 2. The normal website build uses the checked-in files.

```sh
npm --prefix site exec -- playwright install chromium
npm run art:site
npm run check:site
npm run test:site
```

The last command exercises the built site in Chromium and reports the selected adapter. It checks all inline previews, scroll and input controls, device loss, mobile layout and still frames. It compiles 46 WGSL examples together and 73 GLSL source lists independently. It checks 38 WebGPU and 297 WebGL 2 numeric probes, including a 3D noise texture and unquantized floating-point colors. A compute pass compares 1,024 wave heights and 1,024 grid vertices to their CPU equivalents, including a mirrored field, a coastal chart and distance fades.

## Find a recipe

```sh
npx --no-install slop3 list
npx --no-install slop3 show webgpu/batches
```

Both commands return JSON and work offline. The second includes a complete, type-checked example for that import, its dependencies, public runtime symbols and the contract for using them. Agents can read [agents.json](agents.json) directly. See [AGENTS.md](AGENTS.md) for a short integration workflow.

| Task | Import | Example |
| --- | --- | --- |
| Match eased departures and arrivals to a constant-speed middle leg | `slop3.js/animation/cruise` | [cruiseSpeed, steadyLeg, travel](examples/animation-cruise.ts) |
| Find the current timed cue and its progress after a jump in playback | `slop3.js/animation/cue-track` | [CueTrack](examples/animation-cue-track.ts) |
| Lift, bend and tumble a sheet of paper in a gust of wind | `slop3.js/animation/paper-flight` | [paperFlight](examples/animation-paper-flight.ts) |
| Tilt and stack horizontal window slats | `slop3.js/animation/venetian-blind` | [venetianBlind](examples/animation-venetian-blind.ts) |
| Turn a self-inking stamp over between two surfaces | `slop3.js/animation/self-inking-stamp` | [library slip](examples/animation-self-inking-stamp.ts) |
| Part a zipper along two curving tapes | `slop3.js/animation/zipper` | [zipper](examples/animation-zipper.ts) |
| Feed a paper strip from a slot and let it flutter free | `slop3.js/animation/paper-strip` | [paperStrip](examples/animation-paper-strip.ts) |
| Sample a clock that eases into a pause, resumes or reverses during playback | `slop3.js/animation/speed-track` | [SpeedTrack](examples/animation-speed-track.ts) |
| Spin a dial to scheduled slots, settle with recoil and rejoin the cruise angle | `slop3.js/animation/indexed-spin` | [IndexedSpin](examples/animation-indexed-spin.ts) |
| Wind a ribbon between reels with changing radii and equal surface travel | `slop3.js/animation/tape-reels` | [tapeReels](examples/animation-tape-reels.ts) |
| Animate a flexible wing with delayed tip motion and reversing twist | `slop3.js/animation/wingbeat` | [wingbeat](examples/animation-wingbeat.ts) |
| Switch a CRT off and on with a shrinking line and a fading dot | `slop3.js/animation/crt-power` | [crtPower](examples/animation-crt-power.ts) |
| Animate mechanical signs and clocks one folding card at a time | `slop3.js/animation/split-flap` | [splitFlap](examples/animation-split-flap.ts) |
| Tilt a rigid body over four wheel contacts and measure diagonal travel | `slop3.js/animation/chassis` | [chassisPose](examples/animation-chassis.ts) |
| Choreograph timed foot placements with planted holds, lift and shortest turns | `slop3.js/animation/step-track` | [StepTrack](examples/animation-step-track.ts) |
| Blend numbers, ease a ramp and interpolate headings across a full turn | `slop3.js/animation/interpolation` | [angleDifference, mix, smooth, smoothWindow](examples/animation-interpolation.ts) |
| Fade a lazy looping sound layer and smooth its low-pass cutoff | `slop3.js/audio/ambient` | [AmbientLoop](examples/audio-ambient.ts) |
| Cut a frame-counted PCM loop with a pickup and a separate picture dissolve | `slop3.js/audio/loop-cut` | [LoopCut](examples/audio-loop-cut.ts) |
| Reduce a normalized level history to an arbitrary number of display bars | `slop3.js/audio/level-bars` | [levelBars](examples/audio-level-bars.ts) |
| Map recorded timestamps to musical beats and back across tempo changes | `slop3.js/audio/beat-grid` | [BeatGrid](examples/audio-beat-grid.ts) |
| Scatter synthesized stereo chimes on a musical scale at a frame-independent rate | `slop3.js/audio/chimes` | [ChimeCloud](examples/audio-chimes.ts) |
| Resolve and play one music cue per group with cancellation, pause and cooldown | `slop3.js/audio/cues` | [CuePlayer](examples/audio-cues.ts) |
| Transform real samples into frequency bins with a reusable, allocation-free FFT | `slop3.js/audio/fft` | [RealFft](examples/audio-fft.ts) |
| Cache compressed sample bytes by version with an HTTP fallback | `slop3.js/audio/files` | [SampleFiles](examples/audio-files.ts) |
| Emit footsteps, splashes, landings and climbing cues from measured travel | `slop3.js/audio/footfalls` | [FootfallClock](examples/audio-footfalls.ts) |
| Mix named Web Audio channels with independent world and menu routes | `slop3.js/audio/mixer` | [AudioMixer](examples/audio-mixer.ts) |
| Synthesize inharmonic chimes, a struck bowl or a swelling organ pipe | `slop3.js/audio/partials` | [ring, voiceBowl, voiceOrganPipe](examples/audio-partials.ts) |
| Prefetch compressed samples, serialize decodes and limit concurrent Web Audio voices | `slop3.js/audio/samples` | [SampleBank](examples/audio-samples.ts) |
| Generate seeded sound, smooth noise and synthesize continuous pitch sweeps | `slop3.js/audio/signal` | [generator, monoBuffer, normalize](examples/audio-signal.ts) |
| Compute distance falloff and stereo pan for a Y-up listener | `slop3.js/audio/spatial` | [stereoField](examples/audio-spatial.ts) |
| Turn PCM around a playback position into a logarithmic frequency curve from 0 to 1 | `slop3.js/audio/spectrum-curve` | [SpectrumCurve](examples/audio-spectrum-curve.ts) |
| Build seekable band envelopes and attack pulses from evenly spaced spectrum curves | `slop3.js/audio/spectrum-track` | [SpectrumTrack](examples/audio-spectrum-track.ts) |
| Build percussive impacts, fine crackle and short granular taps without sample files | `slop3.js/audio/textures` | [crackle, granularTap, impact](examples/audio-textures.ts) |
| Seek a sequence of anchored image zooms and timed dissolves | `slop3.js/camera/shot-track` | [ShotTrack](examples/camera-shot-track.ts) |
| Smooth camera height over stairs, airborne motion and landings between simulation ticks | `slop3.js/camera/step-pose` | [StepPose](examples/camera-step-pose.ts) |
| Sample suspended rope spans and semicircular terminal turns | `slop3.js/geometry/cable` | [cablePoint, spanPoint, terminalRopePoint](examples/geometry-cable.ts) |
| Round turns in an axis-aligned grid path for both geometry and moving vehicles | `slop3.js/geometry/grid-track` | [GridTrack, pointOnTurn, railTurn](examples/geometry-grid-track.ts) |
| Project a flat decal across the folds of a triangulated surface | `slop3.js/geometry/drape` | [faceSurface](examples/geometry-drape.ts) |
| Repair nonfinite HDR samples before bloom, temporal history or exposure measurement | `slop3.js/post/hdr-repair` | [HdrRepair](examples/post-hdr-repair.ts) |
| Compose depth-based reflections and sunlit mist with an optional moving shadow map | `slop3.js/post/webgpu-atmosphere` | [ScreenLight](examples/post-webgpu-atmosphere.ts) |
| Create a camera-facing canvas label with a bottom pivot and wrap measured text | `slop3.js/three/canvas-sprite` | [canvasSprite, disposeLabel, wrapText](examples/three-canvas-sprite.ts) |
| Batch sculpted triangles, plates, boxes and pixel accents by shared finish | `slop3.js/three/sculpt-batch` | [SculptBatch](examples/three-sculpt-batch.ts) |
| Paint sculpted creases and masked strand highlights on a Three.js standard material | `slop3.js/three/surface-paint` | [paintCreases, withHairSheen](examples/three-surface-paint.ts) |
| Pick translated boxes and capped vertical cylinders with a sight ray | `slop3.js/geometry/intersections` | [cylinderEntry, intersectBox](examples/geometry-intersections.ts) |
| Find the tangent contacts, angle and length between two belt pulleys | `slop3.js/geometry/belt-span` | [beltSpan](examples/geometry-belt-span.ts) |
| Generate matching torn paper edges with a seeded mix of drift and fibers | `slop3.js/geometry/torn-edge` | [tornEdge](examples/geometry-torn-edge.ts) |
| Open a camera iris with curved blades on fixed pins | `slop3.js/geometry/iris` | [iris](examples/geometry-iris.ts) |
| Roll a flat mesh around a moving crease and turn the page back on itself | `slop3.js/geometry/page-curl` | [curlPage](examples/geometry-page-curl.ts) |
| Keep short presses until a simulation tick, read opposing axes and detect double taps | `slop3.js/input/buttons` | [Buttons, DoubleTap](examples/input-buttons.ts) |
| Route keyboard, drag, relative mouse and wheel events to a focused game canvas | `slop3.js/input/canvas` | [CanvasControls, isEditableTarget](examples/input-canvas.ts) |
| Track held interactions with separate progress, repeat pulses and a one-shot blocked hint | `slop3.js/input/hold` | [HoldCycle](examples/input-hold.ts) |
| Map mouse and local movement input to a Y-up view and planar velocity | `slop3.js/input/look` | [movementAxes, turnLook, viewDirection](examples/input-look.ts) |
| Request, release and recover pointer lock with optional fullscreen keyboard capture | `slop3.js/input/pointer-lock` | [PointerLock](examples/input-pointer-lock.ts) |
| Measure the shortest gap between rectangular zones along a closed grid track | `slop3.js/navigation/circuits` | [measureCircuit, railGap, railWindows](examples/navigation-circuits.ts) |
| Plot a compass course with a lateral offset on an east/south plane | `slop3.js/navigation/course` | [chartDistance, courseFrom, pointOnCourse](examples/navigation-course.ts) |
| Locate walkable floor heights and the nearest safe stand in square rings | `slop3.js/navigation/footing` | [ringStand, supportHeight](examples/navigation-footing.ts) |
| Fit closed route elevations between fixed stops, terrain samples and slope limits | `slop3.js/navigation/grades` | [alignRunningGrade, rampEnvelope, terrainGuide](examples/navigation-grades.ts) |
| Join connected paths into branch-to-branch polylines, including closed loops | `slop3.js/navigation/lines` | [traceLines](examples/navigation-lines.ts) |
| Index static map features for deterministic circular proximity queries | `slop3.js/navigation/neighbors` | [Neighborhood](examples/navigation-neighbors.ts) |
| Index axis-aligned track sections and interpolate sampled elevations | `slop3.js/navigation/track-profile` | [profileDistance, profileHeight, trackProfile](examples/navigation-track-profile.ts) |
| Fit, pan and zoom a map about a screen-space anchor | `slop3.js/navigation/viewport` | [ChartViewport](examples/navigation-viewport.ts) |
| Route a walker over stepped ground or choose a reachable wandering destination | `slop3.js/navigation/walk` | [findPath, wanderPath](examples/navigation-walk.ts) |
| Find budgeted weighted routes with a heuristic, route metadata and stale-node filtering | `slop3.js/navigation/weighted-path` | [weightedPath](examples/navigation-weighted-path.ts) |
| Sample ridge lift, lee turbulence and prevailing wind over a heightfield | `slop3.js/physics/airflow` | [Airflow](examples/physics-airflow.ts) |
| Check a feet-anchored box against full or custom-shaped voxel cells | `slop3.js/physics/cells` | [bodyBounds, boxOverlapsCell, intersectsCells](examples/physics-cells.ts) |
| Generate wind-aligned cloud streets and sample lift under their footprints | `slop3.js/physics/cloud-streets` | [STREET_HALF_LENGTH, STREET_HALF_WIDTH, cloudStreets](examples/physics-cloud-streets.ts) |
| Simulate a banked glider, flare, sink and vertical lift independently of the world | `slop3.js/physics/glider` | [GliderFlight](examples/physics-glider.ts) |
| Accumulate horizontal impulses with separate air and ground drag | `slop3.js/physics/impulse` | [HorizontalImpulse](examples/physics-impulse.ts) |
| Convert movement to ladder ascent, lateral sliding and detachment | `slop3.js/physics/ladder` | [ladderVelocity](examples/physics-ladder.ts) |
| Find and animate a two-stage ledge climb using a body clearance callback | `slop3.js/physics/ledge` | [climbFrame, findClimb](examples/physics-ledge.ts) |
| Check pedestrian clearance along a route and against a rotated box | `slop3.js/physics/obstacles` | [orientedOverlap, pathClear](examples/physics-obstacles.ts) |
| Sweep a moving body along one axis and settle on stairs or against walls | `slop3.js/physics/sweep` | [AxisSweep](examples/physics-sweep.ts) |
| Sample seeded updrafts that drift, expand and weaken with altitude | `slop3.js/physics/thermals` | [ThermalField](examples/physics-thermals.ts) |
| Meter HDR luminance and adapt exposure on the GPU | `slop3.js/post/auto-exposure` | [AutoExposure](examples/post-auto-exposure.ts) |
| Composite a soft HDR bloom in place before tone mapping | `slop3.js/post/bloom` | [Bloom](examples/post-bloom.ts) |
| Tone map a linear HDR frame, composite an overlay and apply a film look | `slop3.js/post/color-grade` | [ColorGrade](examples/post-color-grade.ts) |
| Focus on the center of the image and blur distant or near surfaces | `slop3.js/post/depth-of-field` | [DepthOfField, focusSamples](examples/post-depth-of-field.ts) |
| Smooth a rendered display buffer using either FXAA or SMAA | `slop3.js/post/edge-smoothing` | [EdgeSmoothing](examples/post-edge-smoothing.ts) |
| Select a single film transform for a custom WebGL display pass | `slop3.js/post/film-looks` | [filmLookShader](examples/post-film-looks.ts) |
| Keep half-resolution color and distance for screen-space reflections | `slop3.js/post/frame-history` | [FrameHistory](examples/post-frame-history.ts) |
| Share camera history, sun position, screen noise and depth uniforms across post passes | `slop3.js/post/frame-view` | [FrameView, reprojectionShader, screenNoiseShader](examples/post-frame-view.ts) |
| Refract the scene above hot highlights at the sampled depth | `slop3.js/post/heat-haze` | [HeatHaze](examples/post-heat-haze.ts) |
| Gather indirect color from nearby surfaces in screen space | `slop3.js/post/indirect-light` | [IndirectLight](examples/post-indirect-light.ts) |
| Extract lens ghosts and anamorphic streaks from bright HDR regions | `slop3.js/post/lens-flare` | [LensFlare](examples/post-lens-flare.ts) |
| Distort a rendered lens with drops, frost or water | `slop3.js/post/lens-weather` | [LensWeather](examples/post-lens-weather.ts) |
| Scatter bright sky through a radial mask around the projected sun | `slop3.js/post/light-shafts` | [LightShafts](examples/post-light-shafts.ts) |
| Reproject scene depth to estimate shutter travel and camera blur | `slop3.js/post/motion-blur` | [MotionBlur](examples/post-motion-blur.ts) |
| Sharpen display color and apply time-varying film grain on the canvas | `slop3.js/post/present` | [Present](examples/post-present.ts) |
| Composite ambient occlusion and trace short contact shadows | `slop3.js/post/screen-shading` | [ScreenShading](examples/post-screen-shading.ts) |
| Resolve color into alternating history targets with projection jitter | `slop3.js/post/temporal-aa` | [TemporalAntialiasing](examples/post-temporal-aa.ts) |
| March directional light through fog with optional shadow comparisons | `slop3.js/post/volumetric-light` | [VolumetricLight](examples/post-volumetric-light.ts) |
| Grade HDR color, blend a sharp overlay and present a WebGPU image | `slop3.js/post/webgpu-grading` | [curves, grade, present](examples/post-webgpu-grading.ts) |
| Build WebGPU post nodes for wet glass, heat, motion blur and defocus | `slop3.js/post/webgpu-lens` | [optics, wetLens](examples/post-webgpu-lens.ts) |
| Build Three.js WebGPU nodes for contact lighting, indirect bounce and sun optics | `slop3.js/post/webgpu-light` | [combineLight, localLight, sunLens](examples/post-webgpu-light.ts) |
| Append temporal antialiasing and adaptive exposure to a Three.js WebGPU pass chain | `slop3.js/post/webgpu-temporal` | [adaptExposure, resolveTemporal](examples/post-webgpu-temporal.ts) |
| Attribute CPU stalls and long frame intervals to the preceding frame and its phases | `slop3.js/render/frame-times` | [FrameTimes](examples/render-frame-times.ts) |
| Measure display refresh and one-second frame pacing without a renderer | `slop3.js/render/pacing` | [FrameStats, measureRefreshRate, nextFrame](examples/render-pacing.ts) |
| Track bounded integer resources with atomic credits and debits | `slop3.js/simulation/balance` | [Balance](examples/simulation-balance.ts) |
| Apply delayed exposure, instant damage, healing and a nonlethal drain to a health pool | `slop3.js/simulation/health` | [ExposureHealth, validHealth](examples/simulation-health.ts) |
| Plan atomic stack exchanges and move items across inventories | `slop3.js/simulation/inventory` | [SlotInventory](examples/simulation-inventory.ts) |
| Synchronize lightning, silent cloud flickers and delayed thunder on a shared clock | `slop3.js/simulation/lightning` | [stormFlash](examples/simulation-lightning.ts) |
| Drain a finite resource and emit periodic ticks while empty | `slop3.js/simulation/meter` | [DepletingMeter](examples/simulation-meter.ts) |
| Seek to any phase of a seeded, weighted schedule without replaying prior events | `slop3.js/simulation/phase-choices` | [PhaseChoices](examples/simulation-phase-choices.ts) |
| Recover wet ground and snow on a shared weather clock and estimate rainbow visibility | `slop3.js/simulation/precipitation` | [rainbowStrength, surfaceCover](examples/simulation-precipitation.ts) |
| Predict a monotonic server clock with a bounded lead between broadcasts | `slop3.js/simulation/prediction` | [PredictionClock](examples/simulation-prediction.ts) |
| Track objectives, tallies and completion for a bounded set of quests | `slop3.js/simulation/quests` | [QuestLog](examples/simulation-quests.ts) |
| Choose nonrepeating variations independently for each surface, voice or animation | `slop3.js/simulation/selection` | [VariationPicker](examples/simulation-selection.ts) |
| Interpolate adjacent authoritative poses and recycle the two snapshot maps | `slop3.js/simulation/snapshots` | [SnapshotPair](examples/simulation-snapshots.ts) |
| Compact stackable items while preserving pinned slots | `slop3.js/simulation/stack-order` | [sortStacks](examples/simulation-stack-order.ts) |
| Advance fixed simulation ticks with a catch-up cap and interpolated rendering | `slop3.js/simulation/step` | [FixedStep](examples/simulation-step.ts) |
| Stabilize NPC attention with a switch threshold and expiring priority | `slop3.js/simulation/threat` | [ThreatTable](examples/simulation-threat.ts) |
| Measure UTF-8 packet traffic and ping latency without opening a socket | `slop3.js/simulation/traffic` | [NetworkStats, utf8Length](examples/simulation-traffic.ts) |
| Time dialogue reveals with Unicode code points and sentence pauses | `slop3.js/simulation/typewriter` | [Typewriter](examples/simulation-typewriter.ts) |
| Budget deterministic simulation work and wake jobs when a dependency loads | `slop3.js/simulation/work` | [DeferredWork, workBatch](examples/simulation-work.ts) |
| Shape beaches, submerged shelves and the deep floor of a finite island map | `slop3.js/terrain/coast` | [CoastalProfile](examples/terrain-coast.ts) |
| Generate seeded coastlines, archipelagos, offshore shelves and inland landmarks | `slop3.js/terrain/islands` | [IslandShape](examples/terrain-islands.ts) |
| Generate deterministic continuous terrain and point samples from text seeds | `slop3.js/terrain/noise` | [hashAt, noise, seedHash](examples/terrain-noise.ts) |
| Transfer an immutable terrain path lookup in a single typed array | `slop3.js/terrain/path-table` | [packPaths, pathAt](examples/terrain-path-table.ts) |
| Modulate terrain heights with basins, ridges, valleys, dunes and terraces | `slop3.js/terrain/relief` | [expandedRelief, rockTerraces, smoothRelief](examples/terrain-relief.ts) |
| Trace a long, connected mountain ridge inside an island footprint | `slop3.js/terrain/ridge` | [mountainSpine](examples/terrain-ridge.ts) |
| Sample a widening river channel and carve its bed and banks into a heightfield | `slop3.js/terrain/river` | [RiverChannel, riverbed](examples/terrain-river.ts) |
| Reach a moving world-space handle with two rigid arm links | `slop3.js/three/arm-reach` | [armReach](examples/three-arm-reach.ts) |
| Trace and denoise ambient occlusion from a WebGL perspective depth texture | `slop3.js/three/depth-occlusion` | [AmbientOcclusion, occlusionScale](examples/three-depth-occlusion.ts) |
| Illuminate a WebGL scene with diffuse irradiance from a live HDR sky | `slop3.js/three/diffuse-sky` | [DiffuseSky](examples/three-diffuse-sky.ts) |
| Smooth the finished opaque WebGL framebuffer with a single FXAA pass | `slop3.js/three/framebuffer-fxaa` | [ImageAntialiasing](examples/three-framebuffer-fxaa.ts) |
| Mask direct sunlight with a sampled terrain heightfield in WebGL | `slop3.js/three/height-shadows` | [TerrainRayShadows](examples/three-height-shadows.ts) |
| Bake a procedural motion into synchronized Three.js rotation and pivot tracks | `slop3.js/three/pose-tracks` | [PoseTracks](examples/three-pose-tracks.ts) |
| Read live per-pass TSL values without a per-object update callback | `slop3.js/three/render-uniforms` | [dataTexture, renderFloat, renderVector](examples/three-render-uniforms.ts) |
| Blend traced screen reflections into glossy Three.js materials | `slop3.js/three/screen-reflections` | [ScreenReflections](examples/three-screen-reflections.ts) |
| Snap a directional shadow map to texels and limit redraws to changes inside its last frustum | `slop3.js/three/shadow-map` | [ShadowMap](examples/three-shadow-map.ts) |
| Warm a Three.js WebGL scene one texture or shader compilation per frame | `slop3.js/three/startup` | [RenderStartup](examples/three-startup.ts) |
| Fit a two-link leg to a rolling outsole during a stride | `slop3.js/three/stride-leg` | [solveStrideLeg](examples/three-stride-leg.ts) |
| Create an additive billboard flame and halo with independently seeded motion | `slop3.js/three/torch` | [torchFlame](examples/three-torch.ts) |
| Bind directional light, depth comparison and quality uniforms for volumetric fog | `slop3.js/three/volume-fog` | [VolumetricFog](examples/three-volume-fog.ts) |
| Schedule a planar WebGL reflection with clipping and a reusable projection matrix | `slop3.js/three/webgl-mirror` | [WebGLMirror](examples/three-webgl-mirror.ts) |
| Capture an HDR WebGPU mirror with oblique clipping and edge-faded TSL lookup | `slop3.js/three/webgpu-mirror` | [WebGPUMirror](examples/three-webgpu-mirror.ts) |
| Stamp clipped solid voxel boxes and reusable shapes into custom storage | `slop3.js/voxel/brush` | [VoxelBrush](examples/voxel-brush.ts) |
| Carve continuous seeded chambers and curved passages across voxel tiles | `slop3.js/voxel/caves` | [CaveVolume, caveTube](examples/voxel-caves.ts) |
| Plan lossless liquid displacement before inserting a solid voxel | `slop3.js/voxel/displacement` | [DisplacementSearch](examples/voxel-displacement.ts) |
| Map rectangular voxel layers to numeric addresses and back | `slop3.js/voxel/lattice` | [CellLattice, cardinalOffsets, faceOffsets](examples/voxel-lattice.ts) |
| Simulate finite-volume liquid with falling cells, refillable sources and pressure | `slop3.js/voxel/liquid` | [LiquidFlow](examples/voxel-liquid.ts) |
| Balance communicating voxel reservoirs and drive flow through lower outlets | `slop3.js/voxel/pressure` | [LiquidPressure](examples/voxel-pressure.ts) |
| Compress sparse and dense voxel tiles into transferable material runs | `slop3.js/voxel/runs` | [RUN_SIDE, RunLayout, packRuns](examples/voxel-runs.ts) |
| Test a grid sight line while leaving the observer and target cells open | `slop3.js/voxel/sight` | [clearSight](examples/voxel-sight.ts) |
| Integrate shadowed volumetric fog over a terrain height texture in GLSL | `slop3.js/webgl/volume-fog` | [MAX_VOLUME_STEPS, materialVolumeSun, standaloneVolumeSun](examples/webgl-volume-fog.ts) |
| Reuse WebGPU samplers across texture atlases, depth comparisons and repeating detail maps | `slop3.js/webgpu/samplers` | [LinearSamplers](examples/webgpu-samplers.ts) |
| Integrate horizontal wind without a jump after a paused frame | `slop3.js/animation/drift` | [Drift](examples/animation-drift.ts) |
| Schedule grid refreshes for a moving eye and reuse the overlap when the world is unchanged | `slop3.js/render/sample-window` | [SampleWindow](examples/render-sample-window.ts) |
| Slide a precipitation roof, heat mask and optional ground channels across a voxel world | `slop3.js/terrain/weather-grid` | [WeatherGrid](examples/terrain-weather-grid.ts) |
| Instance a seeded weather layer on a single camera-facing quad | `slop3.js/three/particle-quads` | [particleQuads](examples/three-particle-quads.ts) |
| Lower and thicken two cloud layers as a weather front approaches | `slop3.js/animation/cloud-decks` | [CloudDecks](examples/animation-cloud-decks.ts) |
| Measure the shortest distance from an eye to a horizontal strip at any heading | `slop3.js/geometry/strip-distance` | [stripDistance](examples/geometry-strip-distance.ts) |
| Keep the closest items in a small draw budget with stable ties | `slop3.js/render/nearest` | [Nearest](examples/render-nearest.ts) |
| Keep an oriented volume mesh and its ray-march uniforms in sync | `slop3.js/three/volume-box` | [VolumeBox](examples/three-volume-box.ts) |
| Turn wind, rain and storms into swell, wave phases and foam | `slop3.js/animation/sea-state` | [seaState](examples/animation-sea-state.ts) |
| Find the fractional surface above a submerged camera in a voxel liquid | `slop3.js/voxel/submersion` | [liquidSurface](examples/voxel-submersion.ts) |
| Cover open terrain around loaded tiles with four non-overlapping rectangles | `slop3.js/terrain/border-strips` | [BorderStrips](examples/terrain-border-strips.ts) |
| Build a tessellated XZ water plane with depth, flow, swell and skylight attributes | `slop3.js/three/ocean-plane` | [oceanPlane](examples/three-ocean-plane.ts) |
| Rank light coverage and visible particle sources with independent budgets | `slop3.js/lighting/emitters` | [EmitterList](examples/lighting-emitters.ts) |
| Write deterministic point attributes for fire, torches, mist and luminous trails | `slop3.js/geometry/fire-motes` | [FireMotes](examples/geometry-fire-motes.ts) |
| Expand point attributes into reusable instanced quads with partial updates | `slop3.js/three/point-sprites` | [PointSprites](examples/three-point-sprites.ts) |
| Pack active point lights and carried lights and skip unchanged GPU uploads | `slop3.js/lighting/packed-lights` | [PackedLights](examples/lighting-packed-lights.ts) |
| Read a bounded voxel region across signed column coordinates without per-cell key lookups | `slop3.js/voxel/column-window` | [columnWindow](examples/voxel-column-window.ts) |
| Transfer changed snapshots and retire worker entries outside the active set | `slop3.js/render/residency` | [Residency](examples/render-residency.ts) · [applyResidency](examples/render-residency.ts) |
| Trade a spare byte buffer with a worker without detaching the visible one | `slop3.js/render/exchange` | [Exchange](examples/render-exchange.ts) |
| Align a light volume to focus chunks and skip rebuilds with identical inputs | `slop3.js/lighting/field-plan` | [FieldPlan](examples/lighting-field-plan.ts) |
| Prioritize a moving window of tiles along a camera path without sorting every step | `slop3.js/render/tile-order` | [TileOrder](examples/render-tile-order.ts) |
| Show replacements for connected tiles together to prevent visible cracks | `slop3.js/render/publication` | [Publication](examples/render-publication.ts) |
| Transfer immutable tile revisions to a worker once and evict by recency and bytes | `slop3.js/render/snapshots` | [SnapshotSender](examples/render-snapshots.ts) · [SnapshotReceiver](examples/render-snapshots.ts) |
| Keep frequently used CPU results within separate byte and entry limits | `slop3.js/render/cache` | [BudgetCache](examples/render-cache.ts) |
| Compress runs of identical 16-bit cells while keeping empty headroom implicit | `slop3.js/voxel/packing` | [VoxelPacker](examples/voxel-packing.ts) |
| Find the dense, edited and submerged layers that may require a mesh | `slop3.js/voxel/layers` | [visibleLayers](examples/voxel-layers.ts) |
| Prioritize surfaces and the camera height band while deferring deeper meshes | `slop3.js/voxel/skyline` | [skylineLayers](examples/voxel-skyline.ts) · [nearLayer](examples/voxel-skyline.ts) |
| Read across voxel column boundaries with a fast path for dense center cells | `slop3.js/voxel/neighborhood` | [neighborAt](examples/voxel-neighborhood.ts) · [neighborhood](examples/voxel-neighborhood.ts) |
| Skip empty or enclosed voxel sections and identify the outer sides of solid ones | `slop3.js/voxel/occlusion` | [SectionOcclusion](examples/voxel-occlusion.ts) |
| Reject hidden faces inside dense sections using cached boundary flags and an occluder table | `slop3.js/voxel/face-mask` | [FaceMask](examples/voxel-face-mask.ts) |
| Emit textured cube faces with corner tints, aligned grain and optional sloped caps | `slop3.js/voxel/block-faces` | [BlockFaces](examples/voxel-block-faces.ts) |
| Share height, optical depth, normalized current and splash between water cells | `slop3.js/voxel/water-vertices` | [WaterVertices](examples/voxel-water-vertices.ts) |
| Pack water ramps, swell weights and per-vertex optics for a voxel section | `slop3.js/voxel/water-mesh` | [WaterMesh](examples/voxel-water-mesh.ts) |
| Bake skylight bytes on indexed solid faces, water walls and ramp tops | `slop3.js/lighting/mesh` | [meshLight](examples/lighting-mesh.ts) |
| Cache sky profiles, local diffuse light and wet surface corners while lighting a section | `slop3.js/lighting/sky-cache` | [SkyCache](examples/lighting-sky-cache.ts) |
| Derive ground mist and sheltered insect habitat below a voxel canopy | `slop3.js/terrain/mist-floor` | [MistFloor](examples/terrain-mist-floor.ts) |
| Detach distant columns, skip static world transforms and retain animated layers | `slop3.js/three/column` | [StreamColumn](examples/three-column.ts) |
| Switch loaded terrain between Three meshes and a native section renderer | `slop3.js/three/section-view` | [SectionView](examples/three-section-view.ts) |
| Expose lit land and water meshes as Three.js geometry with a matching WebGPU layout | `slop3.js/three/terrain-geometry` | [TerrainGeometry](examples/three-terrain-geometry.ts) · [terrainLayout](examples/three-terrain-geometry.ts) |
| Reuse WebGPU storage views for fixed instance transforms across camera passes | `slop3.js/three/instance-storage` | [InstanceStorage](examples/three-instance-storage.ts) |
| Choose one ranked site per XZ cell from real terrain samples | `slop3.js/terrain/anchors` | [selectAnchors](examples/terrain-anchors.ts) |
| Group trees by spatial region and model for culling and worker transfers | `slop3.js/terrain/grove` | [groveBatches](examples/terrain-grove.ts) |
| Build flat-shaded crowns, open trunks and optional drooping fronds | `slop3.js/geometry/canopy` | [canopy](examples/geometry-canopy.ts) |
| Place a shared Three.js tree model with rooted lean and per-instance brightness | `slop3.js/three/trees` | [treeInstances](examples/three-trees.ts) |
| Scatter paired grass blades into a seven-float instance stream | `slop3.js/terrain/grass` | [grassPatch](examples/terrain-grass.ts) |
| Bind packed grass rows to a segmented Three.js blade strip without copying the instance stream | `slop3.js/three/blades` | [bladeGeometry](examples/three-blades.ts) |
| Overlay sparse edits on generated tiles and collect a one-cell border for worker meshing | `slop3.js/voxel/edits` | [VoxelEdits](examples/voxel-edits.ts) |
| Merge exposed voxel faces into rectangles with consistent winding | `slop3.js/voxel/greedy` | [GreedyFaces](examples/voxel-greedy.ts) |
| Pack merged faces and fine shapes into one indexed mesh with atlas IDs and shaded RGB | `slop3.js/voxel/atlas-mesh` | [AtlasMeshBuilder](examples/voxel-atlas-mesh.ts) |
| Dispatch the nearest dirty tile and reject stale worker replies | `slop3.js/render/jobs` | [TileJobs](examples/render-jobs.ts) |
| Build adaptive, indexed heightfield regions with shared border vertices | `slop3.js/terrain/mesh` | [terrainMesh](examples/terrain-mesh.ts) |
| Interpolate the rendered outline across skipped height samples | `slop3.js/terrain/edges` | [edgeHeight](examples/terrain-edges.ts) |
| Bake and sample aligned RG8 heights and RGBA8 colors | `slop3.js/terrain/surface-map` | [surfaceMap](examples/terrain-surface-map.ts) |
| Cache the uncovered cells touching resident terrain, including corner neighbours | `slop3.js/terrain/ring` | [TerrainRing](examples/terrain-ring.ts) |
| Blend detailed samples into a surrounding coarse mesh | `slop3.js/terrain/blend` | [blendGrid](examples/terrain-blend.ts) |
| Bridge coarse slopes to individual cells with vertical quads | `slop3.js/terrain/skirts` | [stitchEdge](examples/terrain-skirts.ts) |
| Budget patch rebuilds and grouped uploads across frames | `slop3.js/terrain/tiles` | [TileUpdates](examples/terrain-tiles.ts) |
| Cull whole columns, layers and distant bounds around a camera | `slop3.js/terrain/detail` | [DetailSphere](examples/terrain-detail.ts) |
| Split one indexed mesh into bounded Three.js draws without copying vertex data | `slop3.js/three/regions` | [regionGroup](examples/three-regions.ts) |
| Upload exact, filtered and optional subset masks for Three.js | `slop3.js/three/coverage` | [CoverageTextures](examples/three-coverage.ts) |
| Start WebGPU and switch to WebGL 2 after failure or on request | `slop3.js/render/backend` | [RendererSwitch](examples/render-backend.ts) |
| Link GLSL and bind textures, samplers and uniform buffers | `slop3.js/webgl/program` | [glProgram](examples/webgl-program.ts) |
| Batch WebGL 2 mesh ranges with optional multi-draw | `slop3.js/webgl/batches` | [GlMeshBatches](examples/webgl-batches.ts) |
| Resolve a multisampled color pass to the canvas | `slop3.js/webgl/multisample` | [GlMultisample](examples/webgl-multisample.ts) |
| Draw packed sections in WebGL 2 using the same camera and culling as WebGPU | `slop3.js/voxel/webgl-sections` | [GlVoxelSections](examples/voxel-webgl-sections.ts) |
| Animate a value and keep its velocity across target changes | `slop3.js/animation/spring` | [Exploded view](examples/animation-spring.ts) |
| Follow a moving subject through the shortest turn and ease the camera zoom | `slop3.js/camera/tracking` | [FocusTrack](examples/camera-tracking.ts) |
| Retract a chase camera before it hits scenery and ease it back out | `slop3.js/camera/boom` | [CameraBoom](examples/camera-boom.ts) |
| Apply a short camera impulse that weakens with distance | `slop3.js/camera/shake` | [CameraShake](examples/camera-shake.ts) |
| Find a camera target by scoring and refining samples of a height field | `slop3.js/camera/landmark` | [pickLandmark](examples/camera-landmark.ts) |
| Turn a cycle phase into heel strike, foot support, lift and toe pitch | `slop3.js/animation/stride` | [strideAt](examples/animation-stride.ts) |
| Solve a two-link limb in its bend plane and clamp unreachable targets | `slop3.js/animation/two-bone` | [twoBone](examples/animation-two-bone.ts) |
| Close, hold and reopen eyelids on a repeatable animation track | `slop3.js/animation/blink` | [blinkClosure](examples/animation-blink.ts) |
| Move from rest to rest along a measured route with a speed limit and symmetric ramps | `slop3.js/animation/travel` | [Travel](examples/animation-travel.ts) |
| Repeat a sequence of stops with individual waiting and travel times | `slop3.js/animation/stop-cycle` | [StopCycle](examples/animation-stop-cycle.ts) |
| Integrate a bounded stream of Y-up particles with per-particle gravity and lifetime | `slop3.js/animation/particles` | [ParticlePool](examples/animation-particles.ts) |
| Blend four-beat walk, diagonal trot and three-beat canter poses | `slop3.js/animation/quadruped` | [Quadruped](examples/animation-quadruped.ts) |
| Turn a cyclic phase into a mirrored oar sweep and blade lift | `slop3.js/animation/rowing` | [rowingStroke](examples/animation-rowing.ts) |
| Drive a pinned cloth panel with two weighted bends | `slop3.js/animation/drape` | [Drape](examples/animation-drape.ts) |
| Drive a piston with a rotating pin and a fixed-length connecting rod | `slop3.js/animation/slider-crank` | [sliderCrank](examples/animation-slider-crank.ts) |
| Cull translated boxes with a WebGPU projection | `slop3.js/frustum` | [Frustum](examples/frustum.ts) |
| Compute bounds, area-weighted normals and box UVs | `slop3.js/geometry` | [Indexed triangles](examples/geometry.ts) |
| Connect elliptical rings or convex outlines | `slop3.js/geometry/loft` | [Vase and bevel](examples/geometry-loft.ts) |
| Follow an unevenly sampled planar polyline by distance | `slop3.js/geometry/path` | [Path2](examples/geometry-path.ts) |
| Sample parallel rails and cross ties on a rising Y-up curve | `slop3.js/geometry/offset-curve` | [offsetCurve](examples/geometry-offset-curve.ts) |
| Cut the corners of a tapered rectangular solid and cap both ends | `slop3.js/geometry/chamfer` | [chamferedPrism](examples/geometry-chamfer.ts) |
| Pack indexed sprite corners with staggered animation phases and stable seeds | `slop3.js/geometry/billboards` | [billboardQuads](examples/geometry-billboards.ts) |
| Split convex faces or cut openings through a surface without losing interpolated attributes | `slop3.js/geometry/clip` | [splitPolygon](examples/geometry-clip.ts) |
| Refine a triangle along large axis spans before bending a surface | `slop3.js/geometry/subdivide` | [subdivideTriangle](examples/geometry-subdivide.ts) |
| Measure a series of fitted cross-sections around a Y-up body | `slop3.js/geometry/silhouette` | [silhouetteSections](examples/geometry-silhouette.ts) |
| Build capped tubes with elliptical sections, distance-based UVs and seam pairs | `slop3.js/geometry/tube` | [tube](examples/geometry-tube.ts) |
| Estimate smoothed, signed curvature per vertex | `slop3.js/geometry/cavity` | [surfaceCavity](examples/geometry-cavity.ts) |
| Expand mirrored palette meshes with optional blended colors | `slop3.js/geometry/sculpt` | [sculpt](examples/geometry-sculpt.ts) |
| Generate a box with smooth bevels, normals and UVs | `slop3.js/geometry/rounded-box` | [Unit block](examples/geometry-rounded-box.ts) |
| Bend a tube or close a loop along a 3D path | `slop3.js/geometry/sweep` | [Bent tube and trefoil](examples/geometry-sweep.ts) |
| Layer materials, bake maps and pack atlas tiles | `slop3.js/materials` | [Worn metal and strips](examples/materials.ts) |
| Make repeatable noise, veins and masks | `slop3.js/materials/patterns` | [Veined stone](examples/materials-patterns.ts) |
| Chain procedural texture modifiers | `slop3.js/materials/modifiers` | [Blue agate](examples/materials-modifiers.ts) |
| Select one of 20 tileable PBR samplers | `slop3.js/materials/presets` | [Green marble](examples/materials-presets.ts) |
| Cache finished images in memory or IndexedDB | `slop3.js/materials/cache` | [Cached floor](examples/materials-cache.ts) |
| Crossfade a limited set of lights | `slop3.js/lighting/slots` | [LightSlots](examples/lighting-slots.ts) |
| Find visible light spill near an occluded emitter | `slop3.js/lighting/visibility` | [LightProbes](examples/lighting-visibility.ts) |
| Select ranked lights with optional spatial separation | `slop3.js/lighting/budget` | [selectLights](examples/lighting-budget.ts) |
| Merge distant lights into a bounded set of representatives | `slop3.js/lighting/clusters` | [clusterLights](examples/lighting-clusters.ts) |
| Encode a linear light falloff as RGBA8 words | `slop3.js/lighting/palette` | [lightPalette](examples/lighting-palette.ts) |
| Find chunk columns touched by six-neighbour lighting | `slop3.js/lighting/columns` | [lightColumns](examples/lighting-columns.ts) |
| Reuse contiguous ranges and plan visibility | `slop3.js/ranges` | [RangePool](examples/ranges.ts) |
| Build indexed cuboids with atlas UVs | `slop3.js/voxel/surfaces` | [SurfaceBuffer](examples/voxel-surfaces.ts) |
| Pack voxel attributes and generate matching WGSL | `slop3.js/voxel/vertices` | [VoxelVertices](examples/voxel-vertices.ts) |
| Cull and batch whole voxel sections on WebGPU | `slop3.js/voxel/sections` | [VoxelSections](examples/voxel-sections.ts) |
| Draw immutable meshes with vertex pulling | `slop3.js/webgpu/batches` | [MeshBatches](examples/webgpu-batches.ts) |
| Share a layout between typed CPU writes and WGSL | `slop3.js/webgpu/uniform-block` | [uniformLayout](examples/webgpu-uniform-block.ts) |
| Bind named textures and samplers with cached views | `slop3.js/webgpu/texture-bindings` | [TextureBindings](examples/webgpu-texture-bindings.ts) |
| Reuse pipelines per material, attachment format and sample count | `slop3.js/webgpu/render-pipelines` | [RenderPipelines](examples/webgpu-render-pipelines.ts) |
| Animate layered ribbons of polar light | `slop3.js/webgpu/aurora` | [auroraWgsl](examples/webgpu-aurora.ts) |
| Place a moon with relief, phase and eclipse tint | `slop3.js/webgpu/moon` | [moonWgsl](examples/webgpu-moon.ts) |
| Light a galaxy with stars and meteors | `slop3.js/webgpu/starfield` | [starfieldWgsl](examples/webgpu-starfield.ts) |
| Add halos, double rainbows and lightning | `slop3.js/webgpu/sky-optics` | [skyOpticsWgsl](examples/webgpu-sky-optics.ts) |
| Match swell, fragment slopes and CPU buoyancy | `slop3.js/webgpu/ocean-waves` | [oceanWaves](examples/webgpu-ocean-waves.ts) |
| March a cloud bank through a noise volume | `slop3.js/webgpu/volumetric-clouds` | [cloudMarchWgsl](examples/webgpu-volumetric-clouds.ts) |
| Use scene depth for solar shafts and flare | `slop3.js/webgpu/sun-shafts` | [sunLensWgsl](examples/webgpu-sun-shafts.ts) |
| Refract light on submerged surfaces | `slop3.js/webgpu/caustics` | [causticsWgsl](examples/webgpu-caustics.ts) |
| Trace relief in padded texture tiles | `slop3.js/webgpu/parallax` | [parallaxWgsl](examples/webgpu-parallax.ts) |
| Shade flames, glow and drifting soot | `slop3.js/webgpu/flame-smoke` | [flameWgsl](examples/webgpu-flame-smoke.ts) |
| Bend grass in gusts and flatten blades under snow | `slop3.js/webgpu/wind-grass` | [bladeWgsl](examples/webgpu-wind-grass.ts) |
| Light nearby surfaces with pulses from a sparse firefly habitat | `slop3.js/webgpu/firefly-light` | [swarmGlowWgsl](examples/webgpu-firefly-light.ts) |
| Wrap seeded rain, snow, petals and fireflies around a moving camera | `slop3.js/webgpu/weather-particles` | [weatherParticleWgsl](examples/webgpu-weather-particles.ts) |
| March a low fog bank over a height field with optional shadowed sunlight | `slop3.js/webgpu/ground-mist` | [groundMistWgsl](examples/webgpu-ground-mist.ts) |
| Trace the horizon of a packed height field to cast long terrain shadows | `slop3.js/webgpu/terrain-shadows` | [terrainVisibilityWgsl](examples/webgpu-terrain-shadows.ts) |
| Fade distant terrain through altitude fog and moving rain curtains | `slop3.js/webgpu/aerial-perspective` | [aerialTransmissionWgsl](examples/webgpu-aerial-perspective.ts) |
| Animate flowing and flickering emission on two selected atlas tiles | `slop3.js/webgpu/emissive-tiles` | [emissiveTilesWgsl](examples/webgpu-emissive-tiles.ts) |
| Animate rising embers, smoke and drifting sparks from stable seeds | `slop3.js/webgpu/fire-particles` | [fireMotionWgsl](examples/webgpu-fire-particles.ts) |
| Collect snow, wet film, puddles and raindrop rings on exposed surfaces | `slop3.js/webgpu/surface-weather` | [weatherCoatWgsl](examples/webgpu-surface-weather.ts) |
| Trace reflections across glossy floors in a resolved color and depth buffer | `slop3.js/webgpu/screen-reflections` | [mirrorRayWgsl](examples/webgpu-screen-reflections.ts) |
| Integrate directional light through haze up to the first visible surface | `slop3.js/webgpu/volumetric-light` | [sunMistWgsl](examples/webgpu-volumetric-light.ts) |
| Defocus a scene around the depth at the center of the lens | `slop3.js/webgpu/depth-of-field` | [depthOfFieldWgsl](examples/webgpu-depth-of-field.ts) |
| Repeat a padded atlas tile with stable gradients and optional palette tinting | `slop3.js/webgpu/atlas-tiles` | [tileTintWgsl](examples/webgpu-atlas-tiles.ts) |
| Blend fine slopes, roughness and brightness from a packed detail atlas | `slop3.js/webgpu/surface-detail` | [surfaceGrainWgsl](examples/webgpu-surface-detail.ts) |
| Gather ambient occlusion, color bounce and short contact shadows from depth | `slop3.js/webgpu/screen-light` | [surfaceLightWgsl](examples/webgpu-screen-light.ts) |
| Upsample low resolution lighting across matching depths without erasing silhouettes | `slop3.js/webgpu/bilateral-upsample` | [combineLightWgsl](examples/webgpu-bilateral-upsample.ts) |
| Reproject and clip a previous frame before temporal antialiasing | `slop3.js/webgpu/temporal-resolve` | [temporalWgsl](examples/webgpu-temporal-resolve.ts) |
| Meter HDR luminance on the GPU and adapt exposure over time | `slop3.js/webgpu/auto-exposure` | [adaptWgsl](examples/webgpu-auto-exposure.ts) |
| Refract the air above bright, hot surfaces in an HDR image | `slop3.js/webgpu/heat-haze` | [heatHazeWgsl](examples/webgpu-heat-haze.ts) |
| Integrate camera motion from depth and the previous projection | `slop3.js/webgpu/motion-blur` | [motionBlurWgsl](examples/webgpu-motion-blur.ts) |
| Draw a dark solar disc with a luminous corona in a linear sky | `slop3.js/webgpu/solar-eclipse` | [eclipseWgsl](examples/webgpu-solar-eclipse.ts) |
| Place two parhelia and an ice halo around a low sun | `slop3.js/webgpu/sun-dogs` | [sunDogsWgsl](examples/webgpu-sun-dogs.ts) |
| Layer iridescent, noctilucent and luminous cloud bands across a sky | `slop3.js/webgpu/sky-veils` | [skyVeilsWgsl](examples/webgpu-sky-veils.ts) |
| Match distant geometry to an atmospheric sky and the apparent sea horizon | `slop3.js/webgpu/horizon-haze` | [horizonHazeWgsl](examples/webgpu-horizon-haze.ts) |
| Turn a wave field without making its crests slide past a moving observer | `slop3.js/animation/wind-frame` | [WindFrame](examples/animation-wind-frame.ts) |
| Sample height and signed slopes while crossing between two moving wave fields | `slop3.js/animation/buoyancy` | [buoyancy](examples/animation-buoyancy.ts) |
| Read shoreline depth from a partial chart with a per-vertex fallback | `slop3.js/webgpu/coast-depth` | [coastDepthWgsl](examples/webgpu-coast-depth.ts) |
| Displace an observer-centered water grid with a stretched outer ring and near and far fades | `slop3.js/webgpu/ocean-grid` | [oceanGridWgsl](examples/webgpu-ocean-grid.ts) |
| Propagate colored light through open voxel cells with deterministic palette priority | `slop3.js/lighting/voxel-field` | [VoxelLightField](examples/lighting-voxel-field.ts) |
| Shade a list of finite-radius lamps and nearby diffuse emitters from a packed GPU buffer | `slop3.js/webgpu/point-lights` | [pointLightsWgsl](examples/webgpu-point-lights.ts) |
| Blend a filtered 3D light volume into direct illumination at open and sheltered surfaces | `slop3.js/webgpu/light-volume` | [lightVolumeWgsl](examples/webgpu-light-volume.ts) |
| Soften projected shadows with four comparison taps and an explicit bias | `slop3.js/webgpu/shadow-filter` | [shadowFilterWgsl](examples/webgpu-shadow-filter.ts) |
| Track resident grid cells and rebuild a narrow signed distance band around changed coverage | `slop3.js/voxel/coverage` | [coverageBand](examples/voxel-coverage.ts) |
| Visit clipped voxel intervals or return the first solid cell | `slop3.js/voxel/ray` | [firstVoxel, visitVoxels](examples/voxel-ray.ts) |
| Test which voxel faces a flood can reach | `slop3.js/voxel/reach` | [CellReach](examples/voxel-reach.ts) |
| Place seeded swarms on a weighted height map | `slop3.js/voxel/scatter` | [scatterPatches](examples/voxel-scatter.ts) |
| Dither detailed terrain into a distant color survey at streaming boundaries | `slop3.js/webgpu/terrain-blend` | [terrainBlendWgsl](examples/webgpu-terrain-blend.ts) |
| Bake seamless grayscale noise from seeded periodic grids | `slop3.js/materials/tile-noise` | [tileNoise](examples/materials-tile-noise.ts) |
| Reconstruct world-space normals from a slope map without storing mesh tangents | `slop3.js/webgpu/tangent-normal` | [tangentNormalWgsl](examples/webgpu-tangent-normal.ts) |
| Rasterize progressive polylines into a compact staged mask | `slop3.js/materials/stroke-mask` | [strokeMask](examples/materials-stroke-mask.ts) |
| Bake seven repeating finishes with matched tangent normals | `slop3.js/materials/finishes` | [clothFinish](examples/materials-finishes.ts) |
| Recolor a shaded swatch while preserving its painted lightness | `slop3.js/webgpu/color-remap` | [recolorWgsl](examples/webgpu-color-remap.ts) |
| Project seven procedural markings onto normalized face coordinates | `slop3.js/webgpu/face-markings` | [markingsWgsl](examples/webgpu-face-markings.ts) |
| Sample a filtered environment cube with roughness and a grazing Fresnel highlight | `slop3.js/webgpu/probe-gloss` | [probeGlossWgsl](examples/webgpu-probe-gloss.ts) |
| Grade a film frame with analog, split-tone, bleach bypass or Nordic color | `slop3.js/webgpu/film-stock` | [analogFilmWgsl](examples/webgpu-film-stock.ts) |
| Balance scene color, simulate low-light vision and adjust the display contrast | `slop3.js/webgpu/color-balance` | [whiteBalanceWgsl](examples/webgpu-color-balance.ts) |
| Recover fine edges with a contrast-adaptive five-tap filter | `slop3.js/webgpu/sharpen` | [sharpenWgsl](examples/webgpu-sharpen.ts) |
| Add time-varying film grain with more texture in the midtones | `slop3.js/webgpu/film-grain` | [filmGrainWgsl](examples/webgpu-film-grain.ts) |
| Scatter sliding drops and wet trails across a camera lens | `slop3.js/webgpu/lens-drops` | [lensDropsWgsl](examples/webgpu-lens-drops.ts) |
| Grow a crystalline frost mask inward from the edges of glass | `slop3.js/webgpu/lens-frost` | [lensFrostWgsl](examples/webgpu-lens-frost.ts) |
| Separate color channels toward the edge of a lens and darken the corners | `slop3.js/webgpu/radial-lens` | [lensShiftWgsl](examples/webgpu-radial-lens.ts) |
| Light a sky gradient with a bright solar disc and halo | `slop3.js/webgpu/solar-disc` | [solarDiscWgsl](examples/webgpu-solar-disc.ts) |
| Tint and fade shallow water as the optical path grows | `slop3.js/webgpu/water-absorption` | [waterTravelWgsl](examples/webgpu-water-absorption.ts) |
| Blend reflection and sunlight across a moving water surface | `slop3.js/webgpu/water-glint` | [waterFresnelWgsl](examples/webgpu-water-glint.ts) |
| Trace foam along a shore and vertical streaks down falling water | `slop3.js/webgpu/shore-foam` | [shoreFoamWgsl](examples/webgpu-shore-foam.ts) |
| Reveal the sky through a refracted underwater window and distort submerged views | `slop3.js/webgpu/refraction-window` | [waterIndexWgsl](examples/webgpu-refraction-window.ts) |
| Scatter three scales of stars over a projected night sky | `slop3.js/webgl/starfield` | [starfieldGlsl](examples/webgl-starfield.ts) |
| Light the night sky with moving, pleated ribbons of polar light | `slop3.js/webgl/aurora` | [auroraGlsl](examples/webgl-aurora.ts) |
| Launch a seeded shower of shooting stars across the sky | `slop3.js/webgl/meteors` | [meteorsGlsl](examples/webgl-meteors.ts) |
| Draw a cratered moon with a changing phase, copper tint and halo | `slop3.js/webgl/moon` | [moonGlsl](examples/webgl-moon.ts) |
| Shape layered clouds and turbulence with smooth value noise without a texture | `slop3.js/webgl/sky-noise` | [skyNoiseGlsl](examples/webgl-sky-noise.ts) |
| Shape a cloud bank with a vertical envelope and adjustable coverage | `slop3.js/webgl/cloud-density` | [cloudDensityGlsl](examples/webgl-cloud-density.ts) |
| Draw a pair of spectral bows opposite a low sun | `slop3.js/webgl/rainbow` | [rainbowGlsl](examples/webgl-rainbow.ts) |
| Illuminate a storm with a forked bolt and a glow above the horizon | `slop3.js/webgl/lightning` | [lightningGlsl](examples/webgl-lightning.ts) |
| Advect a water surface and compute its filtered wave slope | `slop3.js/webgl/water-waves` | [waterWavesGlsl](examples/webgl-water-waves.ts) |
| Layer expanding rain rings over a water surface | `slop3.js/webgl/rain-rings` | [rainRingsGlsl](examples/webgl-rain-rings.ts) |
| Paint filtered whitecaps and shallow breakers on wind-driven waves | `slop3.js/webgl/wind-foam` | [windFoamGlsl](examples/webgl-wind-foam.ts) |
| Project moving caustic light onto a submerged surface | `slop3.js/webgl/caustics` | [causticsGlsl](examples/webgl-caustics.ts) |
| Grade a display image with analog, teal and orange, bleach bypass or Nordic film | `slop3.js/webgl/film-stock` | [analogFilmGlsl](examples/webgl-film-stock.ts) |
| Balance white, simulate low light and tune display saturation and contrast | `slop3.js/webgl/color-balance` | [whiteBalanceGlsl](examples/webgl-color-balance.ts) |
| Recover local contrast from five neighboring display pixels | `slop3.js/webgl/sharpen` | [sharpenGlsl](examples/webgl-sharpen.ts) |
| Slip a red ink plate across fixed paper fibers and halftone dots | `slop3.js/webgl/ink-print` | [inkPrintGlsl](examples/webgl-ink-print.ts) |
| Shade a transparent soap film with iridescent bands, rim light and glints | `slop3.js/webgl/soap-film` | [soapFilmGlsl](examples/webgl-soap-film.ts) |
| Shade a CRT with scan lines, rolling flyback and a luminous shutdown | `slop3.js/webgl/crt-raster` | [crtRasterGlsl](examples/webgl-crt-raster.ts) |
| Displace horizontal video strips and split the color channels on a source frame | `slop3.js/webgl/signal-tear` | [signalTearGlsl](examples/webgl-signal-tear.ts) |
| Bend a luminous tunnel around a drifting axis with spectrum and pulse inputs | `slop3.js/webgl/spectral-tunnel` | [spectralTunnelGlsl](examples/webgl-spectral-tunnel.ts) |
| Add animated, luminance-sensitive grain to the finished image | `slop3.js/webgl/film-grain` | [filmGrainGlsl](examples/webgl-film-grain.ts) |
| Slide refracting drops and trails down a lens | `slop3.js/webgl/lens-drops` | [lensDropsGlsl](examples/webgl-lens-drops.ts) |
| Grow irregular frost crystals along the edge of a lens | `slop3.js/webgl/lens-frost` | [lensFrostGlsl](examples/webgl-lens-frost.ts) |
| Offset red and blue channels, darken the corners and refract the image | `slop3.js/webgl/radial-lens` | [lensShiftGlsl](examples/webgl-radial-lens.ts) |
| Light a 22-degree ice halo and two sun dogs around a low sun | `slop3.js/webgl/sun-halo` | [sunHaloGlsl](examples/webgl-sun-halo.ts) |
| Draw a filtered solar disc with a warm horizon tint | `slop3.js/webgl/solar-disc` | [solarDiscGlsl](examples/webgl-solar-disc.ts) |
| Shade a dark lunar silhouette and the bright corona around its rim | `slop3.js/webgl/solar-eclipse` | [solarEclipseGlsl](examples/webgl-solar-eclipse.ts) |
| Extract bright highlights and mirror six spectral lens ghosts around a halo | `slop3.js/webgl/lens-ghosts` | [lensGhostsGlsl](examples/webgl-lens-ghosts.ts) |
| Stretch highlights along a lens axis with a symmetric 25-tap filter | `slop3.js/webgl/anamorphic-streak` | [anamorphicStreakGlsl](examples/webgl-anamorphic-streak.ts) |
| Fade distant surfaces through low mist and moving curtains of rain | `slop3.js/webgl/aerial-perspective` | [aerialPerspectiveGlsl](examples/webgl-aerial-perspective.ts) |
| Bend rooted blades and flower stems with gusts, ripples and frost | `slop3.js/webgl/wind-grass` | [windGrassGlsl](examples/webgl-wind-grass.ts) |
| Trace sunbeams through gaps in a screen-space occlusion mask | `slop3.js/webgl/light-shafts` | [lightShaftsGlsl](examples/webgl-light-shafts.ts) |
| Animate a torch flame and a soft flickering glow on billboards | `slop3.js/webgl/torch-flame` | [torchFlameGlsl](examples/webgl-torch-flame.ts) |
| Move, size and shade rising smoke, embers, flames and drifting sparks | `slop3.js/webgl/fire-particles` | [fireParticleGlsl](examples/webgl-fire-particles.ts) |
| Refract the air above hot orange surfaces with rising turbulence | `slop3.js/webgl/heat-haze` | [heatHazeGlsl](examples/webgl-heat-haze.ts) |
| Read water depth from a coastal chart without shifting its outer samples | `slop3.js/webgl/coast-depth` | [coastDepthGlsl](examples/webgl-coast-depth.ts) |
| Combine shoreline lace, moving foam and waterfall streaks | `slop3.js/webgl/shore-foam` | [shoreFoamGlsl, fallStreakGlsl](examples/webgl-shore-foam.ts) |
| Tint a water column and attenuate light returning from the bottom | `slop3.js/webgl/water-absorption` | [waterBodyGlsl, waterOpacityGlsl](examples/webgl-water-absorption.ts) |
| Reflect the sky and add sun glints to rippled water | `slop3.js/webgl/water-glint` | [waterFresnelGlsl, waterGlintGlsl](examples/webgl-water-glint.ts) |
| See the sky through Snell’s window as the camera dives | `slop3.js/webgl/refraction-window` | [refractionWindowGlsl](examples/webgl-refraction-window.ts) |
| Match ocean displacement to filtered normals across two crossing swells | `slop3.js/webgl/ocean-waves` | [seaPhasesGlsl, seaSlopeGlsl](examples/webgl-ocean-waves.ts) |
| Project a mirror texture through water slopes and fade to a fallback at the edges | `slop3.js/webgl/planar-reflection` | [planarReflectionGlsl](examples/webgl-planar-reflection.ts) |
| Pool rain on level ground and darken damp surfaces with a grazing sheen | `slop3.js/webgl/wet-ground` | [skyNoiseGlsl, wetGroundGlsl, wetSheenGlsl](examples/webgl-wet-ground.ts) |
| Animate filtered impact rings and splashes on wet ground | `slop3.js/webgl/rain-impacts` | [skyNoiseGlsl, rainImpactGlsl, filmDropsGlsl](examples/webgl-rain-impacts.ts) |
| Trace and refine glossy reflections in a color and depth buffer | `slop3.js/webgl/screen-reflections` | [screenReflectionsGlsl](examples/webgl-screen-reflections.ts) |
| Reconstruct view positions, project them and find their previous screen coordinates | `slop3.js/webgl/view-depth` | [viewDepthGlsl](examples/webgl-view-depth.ts) |
| Limit camera streaks in screen space and sample motion with a jittered shutter | `slop3.js/webgl/motion-blur` | [motionBlurGlsl](examples/webgl-motion-blur.ts) |
| Accumulate subpixel samples without trailing bright colors across moving edges | `slop3.js/webgl/temporal-resolve` | [temporalResolveGlsl](examples/webgl-temporal-resolve.ts) |
| Focus a lens on a movable patch of perspective depth while ignoring sky and held objects | `slop3.js/webgl/autofocus` | [autofocusGlsl](examples/webgl-autofocus.ts) |
| Defocus a perspective image with a depth-aware golden-angle disk and independent foreground strength | `slop3.js/webgl/depth-of-field` | [depthOfFieldGlsl](examples/webgl-depth-of-field.ts) |
| Meter a linear HDR scene and follow the target exposure with independent rise and fall rates | `slop3.js/webgl/auto-exposure` | [meteringGlsl](examples/webgl-auto-exposure.ts) |
| Recover a view-space face normal from derivatives or from the nearest sides of a depth discontinuity | `slop3.js/webgl/depth-normals` | [depthNormalsGlsl](examples/webgl-depth-normals.ts) |
| Trace a short view-space sun ray against the depth image to tighten contact at creases | `slop3.js/webgl/contact-shadows` | [contactShadowsGlsl](examples/webgl-contact-shadows.ts) |
| Gather one diffuse bounce from nearby lit pixels and tint the receiving surface | `slop3.js/webgl/indirect-light` | [indirectLightGlsl](examples/webgl-indirect-light.ts) |
| Integrate sunlight through homogeneous haze with optional shadow-map or procedural visibility | `slop3.js/webgl/volumetric-light` | [volumeMarchGlsl](examples/webgl-volumetric-light.ts) |
| Read packed heights and recover smooth normals | `slop3.js/webgl/heightfield` | [heightNormalGlsl](examples/webgl-heightfield.ts) |
| Cast soft shadows from a height map | `slop3.js/webgl/terrain-shadows` | [terrainShadowsGlsl](examples/webgl-terrain-shadows.ts) |
| Accumulate snow on exposed slopes | `slop3.js/webgl/ground-snow` | [groundSnowGlsl](examples/webgl-ground-snow.ts) |
| Repeat and tint a padded tile across a merged face | `slop3.js/webgl/atlas-tiles` | [atlasTilesGlsl](examples/webgl-atlas-tiles.ts) |
| Decode normal slopes in a derivative tangent frame | `slop3.js/webgl/tangent-normal` | [tangentNormalGlsl](examples/webgl-tangent-normal.ts) |
| Trace relief in an atlas without spilling into adjacent tiles | `slop3.js/webgl/parallax` | [parallaxGlsl](examples/webgl-parallax.ts) |
| Blend tiling grain or a padded material detail layer | `slop3.js/webgl/surface-detail` | [surfaceDetailGlsl](examples/webgl-surface-detail.ts) |
| Integrate low fog above a local floor | `slop3.js/webgl/ground-mist` | [groundMistGlsl](examples/webgl-ground-mist.ts) |
| Keep firefly orbits beneath a canopy | `slop3.js/webgl/firefly-motion` | [fireflyMotionGlsl](examples/webgl-firefly-motion.ts) |
| Cast synchronized light from nearby swarms | `slop3.js/webgl/firefly-light` | [fireflyLightGlsl](examples/webgl-firefly-light.ts) |
| Trace cloud banks and read their depth | `slop3.js/webgl/volumetric-clouds` | [cloudMarchGlsl](examples/webgl-volumetric-clouds.ts) |
| Shift pigment while retaining painted shadows | `slop3.js/webgl/color-remap` | [recolorGlsl](examples/webgl-color-remap.ts) |
| Project seven masks onto a face | `slop3.js/webgl/face-markings` | [markingsGlsl](examples/webgl-face-markings.ts) |
| Paint folds and lift ridges | `slop3.js/webgl/cavity-paint` | [cavityPaintGlsl](examples/webgl-cavity-paint.ts) |
| Light hair, fur or silk with a shifted specular band | `slop3.js/webgl/strand-sheen` | [strandSheenGlsl](examples/webgl-strand-sheen.ts) |
| Light the sky with six animated cloud bands | `slop3.js/webgl/sky-veils` | [skyVeilsGlsl](examples/webgl-sky-veils.ts) |
| Animate rain, snow, ash, hail and petals | `slop3.js/webgl/weather-particles` | [precipitationMotionGlsl](examples/webgl-weather-particles.ts) |
| Snap a displaced ocean grid to the camera | `slop3.js/webgl/ocean-grid` | [oceanGridGlsl](examples/webgl-ocean-grid.ts) |
| Light flowing tiles and flickering embers | `slop3.js/webgl/emissive-tiles` | [flowEmissionGlsl](examples/webgl-emissive-tiles.ts) |
| Blend terrain at detail and streaming boundaries | `slop3.js/webgl/terrain-blend` | [terrainBlendGlsl](examples/webgl-terrain-blend.ts) |
| Sample colored voxel lighting in a 3D texture | `slop3.js/webgl/light-volume` | [lightSampleGlsl](examples/webgl-light-volume.ts) |
| Toggle a GLSL material patch without replacing previous hooks | `slop3.js/three/shader-feature` | [ShaderFeature, patchChunk, skipDarkPointLights](examples/three-shader-feature.ts) |
| Draw a full-screen triangle with a Three.js WebGLRenderer | `slop3.js/three/screen-pass` | [ScreenPainter](examples/three-screen-pass.ts) |
| Smooth a GPU measurement without reading pixels on the CPU | `slop3.js/three/temporal-value` | [TemporalValue](examples/three-temporal-value.ts) |
| Wrap two linear tile views without copying their storage | `slop3.js/three/detail-textures` | [detailTextures](examples/three-detail-textures.ts) |
| Build a rod or a rectangular beam between two 3D endpoints | `slop3.js/three/spans` | [rodBetween](examples/three-spans.ts) |
| Merge temporary geometries into a single mesh per material reference | `slop3.js/three/assembly` | [Assembly](examples/three-assembly.ts) |
| Write moving colored particles into one Three.js instanced mesh | `slop3.js/three/particle-instances` | [ParticleInstances](examples/three-particle-instances.ts) |
| Snap an orthographic shadow target and schedule redraws | `slop3.js/three/shadow-focus` | [ShadowFocus](examples/three-shadow-focus.ts) |
| Fit an offscreen target and schedule camera captures | `slop3.js/three/capture` | [CaptureSchedule, captureSize, captureRatio](examples/three-capture.ts) |
| Cut or retessellate static Three.js geometry with material groups and linear attributes | `slop3.js/three/reshape` | [reshapeGeometry](examples/three-reshape.ts) |
| Measure a morphed skin in bind space by height and dominant joints | `slop3.js/three/bind-bounds` | [BindBounds](examples/three-bind-bounds.ts) |
| Convert indexed surface arrays into a Three.js skin with smooth UV seams | `slop3.js/three/skin-geometry` | [skinGeometry](examples/three-skin-geometry.ts) |
| Bind absolute joint centers and renew a pooled mesh’s bone palette | `slop3.js/three/skeleton` | [bindSkeleton](examples/three-skeleton.ts) |
| Build named shape keys and update individual meshes | `slop3.js/three/morph-targets` | [setRelativeMorphs](examples/three-morph-targets.ts) |
| Batch compatible Three.js meshes | `slop3.js/three/batches` | [IndexedPass](examples/three-batches.ts) |
| Refine Three.js visibility tests using cached world-space bounding boxes | `slop3.js/three/box-culling` | [BoxCulling](examples/three-box-culling.ts) |
| Shade surfaces with a reusable directional shadow map | `slop3.js/three/directional-shadows` | [DirectionalShadows](examples/three-directional-shadows.ts) |
| Chain HDR fullscreen effects and resolve MSAA depth | `slop3.js/three/fullscreen-passes` | [FullscreenPasses](examples/three-fullscreen-passes.ts) |
| Prepare cached WebGPU views of packed Three.js geometry | `slop3.js/three/geometry-views` | [GeometryViews](examples/three-geometry-views.ts) |
| Insert native draws into an existing Three.js pass | `slop3.js/three/native-pass` | [installNativePass, activeDevice](examples/three-native-pass.ts) |
| Mirror a camera across a plane with optional WebGPU clipping | `slop3.js/three/planar-reflection` | [PlanarReflection](examples/three-planar-reflection.ts) |
| Project a linear HDR cube map onto a Three.js light probe | `slop3.js/three/sky-harmonics` | [projectCubeFaces](examples/three-sky-harmonics.ts) |
| Capture the sky for rough surface reflections | `slop3.js/three/sky-probe` | [SkyProbe](examples/three-sky-probe.ts) |
| Reuse prepared WebGPU draws for static meshes sharing a node material | `slop3.js/three/static-draws` | [StaticDraws](examples/three-static-draws.ts) |
| Wrap a packed voxel surface as Three.js geometry without copying its arrays | `slop3.js/three/surface-geometry` | [SurfaceGeometry](examples/three-surface-geometry.ts) |
| Offset a projection for temporal AA and reproject into the previous frame | `slop3.js/three/temporal-camera` | [CameraHistory](examples/three-temporal-camera.ts) |
| Coalesce small Three.js uniform uploads | `slop3.js/three/uniform-uploads` | [batchUniformUploads](examples/three-uniform-uploads.ts) |
| Upload a tightly packed RGBA8 Data3DTexture to WebGPU in one write | `slop3.js/three/volume-uploads` | [batchVolumeUploads](examples/three-volume-uploads.ts) |

## Build a game loop

Keep a separate [fixed clock](examples/simulation-step.ts) for each independent simulation. Give the clock elapsed seconds and a maximum number of ticks per frame. Read `blend` for render interpolation. Call `reset()` when leaving the scene. The renderer can have its own [frame cap](examples/render-pacing.ts). Use [frame times](examples/render-frame-times.ts) to report where the previous frame went.

```ts
import { FixedStep } from 'slop3.js/simulation/step'
import { AxisSweep } from 'slop3.js/physics/sweep'
import { HorizontalImpulse } from 'slop3.js/physics/impulse'

const clock = new FixedStep(1 / 60, 6)
const feet: [number, number, number] = [0, 0, 0]
const body = new AxisSweep(([x, y]) => y >= 0 && x < 5)
const push = new HorizontalImpulse({ ground: .15, air: .8, rest: .01 })

export function tick(seconds: number, speed: number) {
  clock.advance(seconds, dt => {
    const [dx] = push.step(dt, true)
    body.move(feet, 0, dt * speed + dx)
  })
  return feet[0]
}
```

Replace the example wall with [cell collision](examples/physics-cells.ts) and supply your own collision shapes. Measure actual travel after the sweep for the [footfall clock](examples/audio-footfalls.ts). Use [buttons](examples/input-buttons.ts) to consume one press at a time and [canvas controls](examples/input-canvas.ts) to attach keyboard or pointer events. Dispose the binding on teardown. Keep the mapping from gestures to game actions in the application.

Choose [walk](examples/navigation-walk.ts) for equal-cost stands, [weighted path](examples/navigation-weighted-path.ts) for a costed graph or [grid track](examples/geometry-grid-track.ts) for vehicles on a known route. Offer cumulative costs to the weighted search. Pass a zero heuristic for Dijkstra or a lower bound for A*. Measure a [circuit](examples/navigation-circuits.ts) once per track revision.

For shared server and client code, the package exposes TypeScript sources for portable imports through the optional `slop3-source` export condition. Use it with a source dependency checker that resolves TypeScript. Ordinary consumers receive compiled ESM and declarations. The portable graph compiles against ES2022 without DOM or Node globals. It includes the terrain, cell, movement and simulation kernels used in the example. Read the export map to check each subpath.

## Add sound

[Generate PCM](examples/audio-signal.ts) and [calculate pan](examples/audio-spatial.ts) without a browser. Create or resume an AudioContext after a user gesture. Connect a [mixer](examples/audio-mixer.ts) to its destination. A [sample bank](examples/audio-samples.ts) deduplicates reads and serializes decoding. [Sample files](examples/audio-files.ts) can cache compressed clips across page loads with a project-specific cache prefix and a version. Keep track URLs, volume policy and the choice of effects in the caller. Stop ambient loops and dispose the mixer before closing the context.

To visualize a decoded recording, create one [spectrum curve](examples/audio-spectrum-curve.ts) per sample rate and read it with `getChannelData(0)` and the playback position in seconds. It needs no AudioContext and also runs in a worker. The curve covers 45 to 3800 Hz by default, adds 3 dB per octave and maps -66 dB to 0. Raise `size` from 1024 to 2048 or 4096 when low notes blur together. Use the [FFT](examples/audio-fft.ts) directly for your own measurements.

## Animate to a recording

Feed each curve directly to a [spectrum track](examples/audio-spectrum-track.ts) at a fixed frame rate. Each push takes a snapshot. Once the recording is complete, read one band per moving part and use positive spectral flux for short accents. Cache the resulting arrays. To jump to frame `i`, use `band[i]` and `hits[i]` without replaying the preceding frames. The levels are relative to the recording, so a constant level throughout a clip produces no motion.

Mark a few known downbeats with [BeatGrid](examples/audio-beat-grid.ts). Use `grid.beatAt(seconds)` for a continuous beat counter and `grid.timeAt(beat)` to plan an [indexed wheel stop](examples/animation-indexed-spin.ts). To turn a poster at a cue, move a [page curl](examples/geometry-page-curl.ts) across a subdivided sheet. Keep the flat positions for seeking backwards.

Animate fixed-aspect artwork with a [shot track](examples/camera-shot-track.ts). The anchor stays at the same normalized position during a zoom. A dissolve freezes the preceding shot at its final crop while the next one starts moving. For loose paper, sample a [fluttering sheet](examples/animation-paper-flight.ts) per flight and transform a few strips across its height. The [smooth window](examples/animation-interpolation.ts) controls its visibility.

Animate a [Venetian blind](examples/animation-venetian-blind.ts) with a slat count and two centre spacings. The packed spacing must be positive and smaller than the hanging pitch. Sample lift from zero to one with tilt in radians from horizontal, up to a quarter turn in either direction. The rail and each pivot drop from the top pivot. As the rail rises, each slat turns flat just before it joins the stack. For Y-up scenes subtract each drop from the top height.

Mark a [library slip](examples/animation-self-inking-stamp.ts) with `selfInkingStamp(gap, span, thickness)`. Set the distance from the ink pad to the paper greater than the diagonal of the die cross section. Sample a normalized press and rotate around the returned axle centre. The die leaves the pad flat and turns through half a revolution only when all four corners can clear both surfaces. Record the imprint at full press.

Open a [pencil case](examples/animation-zipper.ts) with `zipper(length, bend, spread)`. Set the length of the curved section and the angle of one open side in radians. Sample a fraction from zero to one. Use the slider distance directly. Sample each tooth or fabric vertex by its original distance from the fixed end. Mirror the lateral offset and angle for the other half.

Feed a [strip of paper](examples/animation-paper-strip.ts) along negative Y. Travel from zero to one reveals the strip. Hold it at one, then advance to two to release it. Each row in the output buffer is a left and right pair of XYZ points. Keep the original width, lengths and random phase when seeking. Freeze the slot transform at release so a moving dispenser leaves detached ribbons behind.

A [cue track](examples/animation-cue-track.ts) reports the time since a caption started and the time it has left. Sample [playback speed](examples/animation-speed-track.ts) independently to slow a layer, hold it still or reverse it. Give the layer the returned source time. This also works when exporting frames out of order.

Reduce normalized levels to [display bars](examples/audio-level-bars.ts) at the current width. For a [loop cut](examples/audio-loop-cut.ts), choose a musical start with some audio before it. Specify the duration in frames and use the same cut for each channel. Its equal-power tail leads into the sample immediately before the start. Leave headroom for overlapping signals and audition at least two passes. The picture dissolve can have its own duration in frames. Mix the two pictures in linear light and draw any titles once after the mix.

For a [winding bench](examples/animation-tape-reels.ts), pass the fraction of ribbon transferred to `tapeReels`. The two packs conserve their total cross-sectional area. Turn the shafts by their separate angles and offset surface markings by the returned travel. Join pulleys with a [belt span](examples/geometry-belt-span.ts) on each side. For a paper strip, build the matching halves from one [seeded tear](examples/geometry-torn-edge.ts).

[Last transmission](demo/gl/relay.ts) combines a stationary [printed texture](examples/webgl-ink-print.ts) and [frame-locked interference](examples/webgl-signal-tear.ts). [Harbour watch](demo/gl/harbour.ts) feeds a procedural radar sweep to a [CRT raster](examples/webgl-crt-raster.ts). Lower the vertical size to see the picture collapse into a phosphor line. [Prismatic current](demo/gl/resonance.ts) maps levels to a [spectral tunnel](examples/webgl-spectral-tunnel.ts) and composites [soap film](examples/webgl-soap-film.ts) over the rings. Both scenes synthesize their control signals so they can run without recordings.

For a [flexible wing](examples/animation-wingbeat.ts), pass the same cycle count to each joint and vary the span fraction from zero at the root to one at the tip. Use the local stroke and sweep to advance along equal-length links. Twist each rib about its link. At constant speed, multiply seconds by beats per second. For varying rates, accumulate cycles over time and keep strength separate.

On a [split-flap display](examples/animation-split-flap.ts), each whole step holds one card. Between steps draw the stationary upper and lower halves, then the moving leaf. Its front carries the old upper half and its back reveals the new lower half. For a staggered row delay the sample time by column.

For a four-wheel vehicle, sample the ground under each wheel and pass the heights to [chassisPose](examples/animation-chassis.ts). Add ride height to the returned center height. Use local roll, pitch and heading in that order. On uneven ground the twist term measures the diagonal difference that the suspension has to absorb.

Use one [step track](examples/animation-step-track.ts) per foot for a choreographed sequence. Set the takeoff and landing in seconds and sample the two tracks on the same clock. A pause holds the landing exactly. For a repeating walk cycle driven by distance, use [strideAt](examples/animation-stride.ts).

## Compose a camera pass

For Three.js r183 on WebGL 2, render a linear HDR frame with depth. Update [FrameView](examples/post-frame-view.ts) after moving the camera. Write each pass into a separate target. Reset [frame history](examples/post-frame-history.ts) on resize or cuts. Convert linear HDR to display color once with [ColorGrade](examples/post-color-grade.ts) and finish with [Present](examples/post-present.ts). On WebGPU, select the [light](examples/post-webgpu-light.ts), [lens](examples/post-webgpu-lens.ts), [grading](examples/post-webgpu-grading.ts) or [temporal](examples/post-webgpu-temporal.ts) nodes for a [fullscreen chain](examples/three-fullscreen-passes.ts). Dispose the chain and all caller-owned targets when a view closes.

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

## Move through rain, clouds and open water

Keep one [sample window](examples/render-sample-window.ts) and one [weather grid](examples/terrain-weather-grid.ts) per view. Supply a reliable world revision to reuse overlapping cells. The following pattern leaves texture publication to the caller. An edit within the margin appears at the next scheduled refresh.

```ts
import { SampleWindow } from 'slop3.js/render/sample-window'
import { WeatherGrid } from 'slop3.js/terrain/weather-grid'

const window = new SampleWindow(2, .25)
const grid = new WeatherGrid(40)

function rain(world: { revision: number, roof(x: number, z: number): number },
  x: number, z: number, seconds: number) {
  const area = window.advance(world, Math.floor(x) - 20, Math.floor(z) - 20, seconds, 0, world.revision)
  if (!area) return
  grid.scan(area, (x, z) => world.roof(x, z))
  return { area, pixels: grid.ceiling }
}
```

Advance [wind drift](examples/animation-drift.ts) once per clock. A [seeded quad](examples/three-particle-quads.ts) can then carry the same pattern into the next cell. In [Rain Check](demo/gpu/effects/puddles/rain.ts) the field texture stays put until the window moves. For clouds, sample [two decks](examples/animation-cloud-decks.ts), place the [volumes](examples/three-volume-box.ts) and rank the [nearest](examples/render-nearest.ts) by [distance to their footprint](examples/geometry-strip-distance.ts).

For a coast, refit [border strips](examples/terrain-border-strips.ts) only after tile membership or positions change. Scale a shared [ocean plane](examples/three-ocean-plane.ts) for each nonempty slot. Drive displacement with [sea state](examples/animation-sea-state.ts). Sample the [liquid surface](examples/voxel-submersion.ts) separately to locate an underwater camera.

## Select lights and exchange a field

1. Use [emitter ranking](examples/lighting-emitters.ts) to keep a stable light budget and a separate nearby particle list. Fill [fire motes](examples/geometry-fire-motes.ts) from far to near. For Three.js, [point sprites](examples/three-point-sprites.ts) share the arrays with instanced quads.
2. Update the [packed lights](examples/lighting-packed-lights.ts) every frame. On change, upload the complete buffer. Always update the point count, carried count and decay even when the buffer stays unchanged.
3. For a volume, [follow the focus](examples/lighting-field-plan.ts) and compare the in-bounds sources and reachable column revisions. Order columns consistently. More than one emitter may share a cell. A new world or a failed job needs a fresh plan.
4. Give each ordered worker a [residency map](examples/render-residency.ts). Apply every packet in order and resolve local coordinates with a [column window](examples/voxel-column-window.ts). The [buffer exchange](examples/render-exchange.ts) allows a single outstanding result and keeps the visible array attached. Transfer the spare with the changed snapshots. On failure reset the exchange, clear the sender and retry with fresh snapshots. [Amethyst Express](demo/gpu/effects/driftmine/tunnel.ts) runs both endpoints locally.

## Stream a voxel column

Start with [tile order](examples/render-tile-order.ts) for a rectangular window and [publication](examples/render-publication.ts) for edits that cross a seam. Give each version a unique number on the worker channel. [Snapshots](examples/render-snapshots.ts) transfer a new version once. Use `prepareFrom` to read revisions directly from existing objects. Send `packet.buffers` with the packet, call `resolve` exactly once in order, and replace both endpoints when the worker restarts.

Use a separate [byte budget](examples/render-cache.ts) to retain [packed voxel arrays](examples/voxel-packing.ts). The packer keeps a plain prefix when run-length encoding would cost as much. Restoring a column creates independent storage, so worker transfers cannot detach the retained data.

For each column, build the [neighbourhood reader](examples/voxel-neighborhood.ts) and select [visible layers](examples/voxel-layers.ts). Schedule the [skyline and camera band](examples/voxel-skyline.ts) first. Every section stores X fastest, then Z, then Y. Face bits run −X, +X, −Z, +Z, +Y, −Y in the same order as `cubeFaces`.

1. [Classify a section](examples/voxel-occlusion.ts). Skip a zero mask. For a solid section, intersect the mask with `edges[index]`. For a mixed section, use [face masks](examples/voxel-face-mask.ts) inside its bounds. Check the resulting candidates against neighbours and material rules.
2. Append [block faces](examples/voxel-block-faces.ts) with the same atlas as the section. For water, reuse [corner samples](examples/voxel-water-vertices.ts) across layers and [pack each section](examples/voxel-water-mesh.ts) separately. The returned depth, current and swell match its vertex order.
3. Pass a [sky cache](examples/lighting-sky-cache.ts) to [meshLight](examples/lighting-mesh.ts) for each packed surface. Keep the [mist field](examples/terrain-mist-floor.ts) separate from the rain roof so a canopy can shelter an open clearing.

With Three.js, keep each [streamed column](examples/three-column.ts) at a fixed transform. [SectionView](examples/three-section-view.ts) retains CPU records while renderers change. The [terrain layout](examples/three-terrain-geometry.ts) shares position and flow arrays. For fixed instances, give [InstanceStorage](examples/three-instance-storage.ts) the storage attribute constructor from your renderer. Geometry disposal releases shared views after their last use.

## Plant a landscape and rebuild edited tiles

For trees, [selectAnchors](examples/terrain-anchors.ts) retains the first highest-ranked site per XZ cell. Call your visitor once for a full scan or supply deterministic square probes to stop after the first successful window in each cell. Keep species, colors and random seeds in the caller. Use [groveBatches](examples/terrain-grove.ts) for regional culling and transfer each eight-float stream with its model key. The [atoll](demo/gpu/effects/atoll/palms.ts) builds a shared [canopy](examples/geometry-canopy.ts), then reads the transforms from [treeInstances](examples/three-trees.ts). Height includes the buried part of the trunk. Put the local hub strictly above the ground line. When a strong lean could escape the usual bounding sphere, the adapter encloses the transformed boxes instead. Dispose the instanced mesh separately from its shared geometry and material.

[grassPatch](examples/terrain-grass.ts) appends pairs of blades with nearby roots. Supply a stable sampler per cell. Pack the result in a Float32Array for [bladeGeometry](examples/three-blades.ts). Its interleaved attributes share your buffer. Keep it attached until you dispose the geometry and include wind displacement in the bounding sphere. The [meadow](demo/gpu/effects/monarch/meadow.ts) reuses the same tip coordinates for flowers.

Use [VoxelEdits](examples/voxel-edits.ts) with an integer address decoder. Material zero clears a cell. Mark the changed tile and any affected neighbours in [TileJobs](examples/render-jobs.ts). Remove empty tiles from the queue and the view. A worker receives address and material pairs including the adjacent border. Use that border for occlusion only. For each exposed face in the central tile call [GreedyFaces.add](examples/voxel-greedy.ts) with a local position and a zero-based atlas tile. Flush matching rectangles to [AtlasMeshBuilder](examples/voxel-atlas-mesh.ts) and append any custom shapes separately.

Return the revision with the mesh. Apply it only if `finish(revision)` returns the key. Call `next` again with the latest viewpoint. The [citadel](demo/gpu/effects/citadel/fortress.ts) runs these steps synchronously to prepare a reproducible animation. The eight CPU modules also work in workers without Three.js, a DOM or a GPU.

## Stream terrain at two resolutions

Start with [a Y-up height grid](examples/terrain-mesh.ts). `side` and `rows` count samples, including the outer rim. Heights are signed 16-bit integers. The step and the optional vertical offset are in world units. A mesh tile spans **two** steps. The `refine` predicate sees the raw corner heights and center. Returning true inserts the center and edge midpoints. A coarse neighbour automatically shares those midpoints. Set a floor to clip the mesh and omit triangles entirely below it.

- **Render the overview.** Supply an XZ origin for the positions. Keep the returned `vertices` lookup to extract [edge heights](examples/terrain-edges.ts). Here the span is a width in world units. Query in grid-local coordinates. [Surface maps](examples/terrain-surface-map.ts) store opaque RGBA8 color and low/high elevation bytes above an integer base. Their stride must preserve both endpoints on both axes.
- **Close the seam.** Feed [TerrainRing](examples/terrain-ring.ts) one byte per cell. Mark detail cells with any nonzero value. Use [blendGrid](examples/terrain-blend.ts) on the surrounding cells, snap the far rim to the rendered edge, then [stitchEdge](examples/terrain-skirts.ts) to fill vertical gaps along detailed neighbours. The consumer chooses the attributes, winding and material of the double-sided skirt.
- **Schedule changes.** Keep a ring and a [TileUpdates](examples/terrain-tiles.ts) queue per source. Queue a radius of two cells when coverage changes so the neighbours of the ring see the new signature. When a resident edge changes height, invalidate it and queue the adjoining cells. Reuse patch identities until the geometry changes. Call `flush` each frame and supply a budget predicate to defer remaining work. [DetailSphere](examples/terrain-detail.ts) can exclude entire columns before checking individual boxes.
- **Adapt to Three.js.** [regionGroup](examples/three-regions.ts) shares attributes and index storage and bounds each draw separately. Lower the minimum bound by the maximum downward displacement in your shader. Dispose all geometries together. Keep the material under your ownership. Use [CoverageTextures](examples/three-coverage.ts) to batch edits to an exact mask, a filtered border and an optional subset. Bind the uniform slots once, call `update()` before drawing and dispose when finished.

The [island](demo/gpu/effects/sakura/island.ts), [cliffs](demo/gpu/effects/ravine/cliffs.ts) and [survey](demo/gpu/effects/sonar/survey.ts) feed both renderers directly. None of the `terrain/` entries requires Three.js.

## Light a voxel scene

A direct ray, a flood and a visibility probe answer different questions. Use [firstVoxel](examples/voxel-ray.ts) to find the first wall along a finite ray. Use [CellReach](examples/voxel-reach.ts) for several targets near one origin. Use [LightProbes](examples/lighting-visibility.ts) to check if light from a hidden source can spill into an open cell you see. Rebuild these caches when the view or layout changes.

```ts
import { selectLights } from 'slop3.js/lighting/budget'

const ranked = [
  { id: 'door', cell: [1, 1, 2] },
  { id: 'sign', cell: [2, 2, 3] },
  { id: 'pier', cell: [14, 0, 5] },
] as const
const lights = selectLights(ranked, 2, { spacing: 8 })
console.log(lights.map(light => light.id)) // ['door', 'pier']
```

Pass a costly visibility check as `eligible`. Selection stops once the budget is full. For distant lights, [clusterLights](examples/lighting-clusters.ts) keeps one high source per cube and reports the group size. For large swarms, [scatterPatches](examples/voxel-scatter.ts) stores sites in spare texture channels. [Mooncap Grove](demo/gpu/effects/mooncap/garden.ts) gives only selected sites a larger pool of light.

Use [lightColumns](examples/lighting-columns.ts) to find the chunks a source can affect. Include the old and new position when a light moves. [lightPalette](examples/lighting-palette.ts) packs linear intensities as RGBA8. Supply one palette for every source tone used by [VoxelLightField](src/lighting/voxel-field.ts).

For Three.js, [ShadowFocus](examples/three-shadow-focus.ts) stabilizes a directional shadow map. A successful `refresh` commits the new pose. [CaptureSchedule](examples/three-capture.ts) handles reflections and other offscreen passes. Call `record` after drawing and use `reset` if the target was replaced. Import `captureSize` alone to fit a target without loading the camera code or Three.js. Times use seconds, measured render cost uses milliseconds.

## Follow a route

Measure a polyline once with [Path2](examples/geometry-path.ts). Give each leg its own [Travel](examples/animation-travel.ts) profile. A [StopCycle](examples/animation-stop-cycle.ts) holds dwell and travel times in seconds and can run against a shared clock.

```ts
import { Path2 } from 'slop3.js/geometry/path'
import { StopCycle } from 'slop3.js/animation/stop-cycle'
import { Travel } from 'slop3.js/animation/travel'

const trail = new Path2([[0, 0], [3, 4], [9, 4]])
const trip = new Travel(trail.length, { speed: 4, acceleration: 2 })
const shuttle = new StopCycle(['lower', 'upper'].map(id => ({
  id, dwell: 3, travel: trip.duration,
})))

function position(seconds: number) {
  const stop = shuttle.at(seconds)
  const d = trip.at(stop.elapsed)
  return trail.at(stop.index ? trail.length - d : d)
}
```

Negative elapsed time keeps the vehicle at the departure point. Use `shuttle.arrival('upper', seconds)` for the next arrival on the same clock. The [railway scene](demo/gpu/effects/viaduct/railway.ts) also spaces the coaches by track distance. To lay parallel rails on a slope, [offsetCurve](examples/geometry-offset-curve.ts) samples horizontal normals in a Y-up frame. A [chamfered prism](examples/geometry-chamfer.ts) supplies capped triangles for the cabin.

## Emit sprites or mesh particles

[ParticlePool](examples/animation-particles.ts) owns mutable position and velocity triples until expiry, eviction or clearing. Use seconds and keep your own attributes in the particle payload. For sprites, [billboardQuads](examples/geometry-billboards.ts) provides indexed corners and a phase and seed per vertex. See [the ember simulation](demo/gpu/effects/firebird/sparks.ts) for recycling and seeking on an absolute clock.

For solid particles, create [ParticleInstances](examples/three-particle-instances.ts) before the first draw and call `update(pool.items)` after simulation, including the last empty frame. Add color, spin axis and size to each particle. Match the pool capacity to the instanced mesh.

## Animate an assembly

```ts
import { Spring } from 'slop3.js/animation/spring'
import { roundedBox } from 'slop3.js/geometry/rounded-box'

const block = roundedBox([1, 1, 1], .065)
const spacing = new Spring(1.1)

export function update(exploded: boolean, seconds: number) {
  const distance = spacing.step(exploded ? 2.2 : 1.1, seconds, 1.45, .82)
  return { block, distance }
}
```

Upload the box's `positions`, `normals`, `uv` and `indices` once. Multiply each grid coordinate by the returned distance. Pass the elapsed time in seconds on each frame. The spring solves the motion for a fixed target over that interval. Frequency is in Hz and damping ranges from 0 (undamped) to 1 (critical). Use `snap(value)` to skip the transition and reset velocity.

## Build a shape from cross-sections

Use `loft` for horizontal elliptical rings, `loftContours` for matching convex outlines, and `sweep` for oriented ellipses along a path. All three run on the CPU without Three.js. Each returns a `MeshTemplate` with XYZ triples in `points` and four numbers per triangle in `triangles`. The first three numbers index points. The fourth selects a palette entry. The [tube example](examples/geometry-sweep.ts) separates the indices and palette IDs for rendering.

By default, `sweep` caps the ends. For a ring or knot, pass at least three stations to `sweep(stations, sides, true)` and omit the repeated endpoint. The final band shares vertices with the first ring and takes its color from the last station.

Keep adjacent sections in order. A ring or station with zero radii retains its vertices and forms a pointed end with some zero-area triangles. For texture coordinates, expand the triangles into XYZ corners and call `boxUvs` from `slop3.js/geometry`. Each face uses its dominant projection plane, so corners at a seam can have different UVs.

### Open a mechanical iris

Call `iris(blades, radius, opening)` from `slop3.js/geometry/iris` with 3 to 64 blades, a positive outer radius and an opening between zero and one. The aperture radius is `radius * opening`. To control clear area instead, take the square root of the desired fraction as in the [camera stop](examples/geometry-iris.ts).

The XY surface faces +Z. Adjacent blades share vertices along circular seams. Use the fourth entry of each triangle as its zero-based blade ID. Keep the same indices while the blade count stays constant and the iris is partially open. Rebuild the index buffer at either endpoint. At zero the fan shares one center vertex. At one both arrays are empty.

### Cut a surface or fit it to a moving body

Use `geometry/tube` for capped, textured surfaces. It returns indexed XYZ positions, UVs and seam pairs. Supply radii per ring. The frame uses the X axis as its width reference and switches to Z near horizontal X tangents. For explicit control of orientation along a path use `geometry/sweep`. Use a shared output object to append tubes in one index space.

To bend a sheet, call `subdivideTriangle` in the two axes that will curve. Use `subtractConvex` to cut a hole through each face. Both functions preserve extra linear vertex channels. The [lantern](demo/gpu/effects/filigree/pierce.ts) reuses one punched sheet around a measured profile. For a static Three.js mesh, [reshapeGeometry](examples/three-reshape.ts) handles attributes, triangle indices and material groups. Update normals after bending.

To make a fitted cover, construct `BindBounds` from the morphed skin and pass a measurement callback to `silhouetteSections`. All sizes are mesh-local. Choose `narrow` and `broad` in the same units as your heights.

```ts
import { BindBounds } from 'slop3.js/three/bind-bounds'
import { silhouetteSections } from 'slop3.js/geometry/silhouette'

const bind = new BindBounds(mesh)
const rows = silhouetteSections([.2, .4, .6],
  (min, max) => bind.bounds(['torso', 'chest'], min, max),
  { narrow: .025, broad: .09, clearance: .015 })
```

## Sculpt a painted surface

Start from [a ring mesh](examples/geometry-loft.ts) or supply your own XYZ points and four integers per face. Keep linear RGB colors in a separate palette. This lets a second instance share the template while changing the dye, proportions and handedness.

```ts
import { loft } from 'slop3.js/geometry/loft'
import { sculpt } from 'slop3.js/geometry/sculpt'
import { surfaceCavity } from 'slop3.js/geometry/cavity'

const bell = loft([
  { y: 0, radius: [.7, .7] },
  { y: .1, radius: [.6, .6], swatch: 1 },
  { y: .9, radius: [.3, .3] },
], 24)
const shell = sculpt(bell, [{ r: .9, g: .6, b: .2 }, { r: .4, g: .2, b: .1 }], {
  cavity: surfaceCavity, scale: [-1, 1, 1],
})
```

The cavity pass works on the indexed shape before the triangles split. A positive value marks a hollow. Leave out the callback for flat faces, or pass `smooth: true` for area-weighted normals alone. Feed `shell.cavity` to a scalar vertex attribute and combine it with [cavity paint](examples/webgl-cavity-paint.ts) in the fragment shader. The [sun seal](demo/core/sun-seal.ts) packs the same data into a reusable texture.

Bake a [finish](examples/materials-finishes.ts) once per resolution. The linear color tile multiplies the underlying dye. Its paired tangent normal points down along the texture Y axis. With Three.js, [wrap both byte views](examples/three-detail-textures.ts) and dispose both maps after the final material releases them.

For moving fabric, sample `hemOffsets` in a [relative morph callback](examples/three-morph-targets.ts) with epsilon zero. The first two channels are trailing and sideways in that order. Construct the mesh after adding its targets and pass its influence array to one [Drape](examples/animation-drape.ts) per panel. Update with seconds, including when the pull returns to zero.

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

### Chain texture modifiers

Run `npm run dev` and open **Materials → Texture Studio** (`#materials/modifiers`). Use the gallery button beside **Recipe** to browse 15 editable examples or choose **From scratch**. Try **Molten basalt** for emission, **Oxidized copper** for masked surfaces and **Weathered rock** for curvature. Move steps with the arrows. The eye bypasses a step without losing its values.

Drag the sphere to rotate it or select **Tiled** to inspect seams. **All maps** exposes nine PNG outputs at 384 × 384 pixels. Copy **Example code** to reuse the current recipe or bake it at another size. Switching recipes discards unsaved edits.

```ts
import { bakeMaterial } from 'slop3.js/materials'
import { materialChain } from 'slop3.js/materials/modifiers'

const sample = materialChain({ type: 'cells', period: 7, seed: 12 }, [
  { type: 'warp', period: 3, seed: 42, strength: .08 },
  { type: 'levels', low: .05, high: .75 },
  { type: 'ramp', stops: [
    { at: 0, color: [234, 171, 68] },
    { at: .12, color: [9, 58, 72] },
    { at: 1, color: [97, 196, 168] },
  ] },
  { type: 'surface', roughness: .25, metalness: .1, relief: .5 },
  { type: 'route', input: 'height', channel: 'metalness', low: 1, high: 0 },
  { type: 'grain', period: 120, seed: 3, channel: 'roughness', blend: 'overlay',
    opacity: .35, mask: { source: 'metalness', low: .7, high: .95 } },
], { resolution: 512 })
const maps = bakeMaterial(sample, { width: 1024, maps: ['color', 'height', 'normal', 'orm'] })
```

Start with `noise`, `cells`, `wave`, `gradient`, `constant`, `checker`, `bricks`, `cracks`, `scratches`, `scatter` or `grain`. Each field supplies matching grayscale and height. You can also pass a pure sampler such as `marble({ seed: 42 })`. The chain snapshots settings in array order. Rebuild it after edits. Set `enabled: false` to bypass a step.

Scalar filters read `input` and write `channel`. Both default to `height`. Other choices are `roughness`, `metalness`, `occlusion`, `alpha`, `emission` and `color`. Scalar reads of color use luma, and scalar writes to color supply grayscale. Coordinate transforms affect the entire material unless you select a channel.

Open **Blending & mask** to choose `normal`, `multiply`, `screen`, `overlay`, `add`, `subtract`, `min` or `max`. Each step blends against the incoming value, then interpolates by opacity times mask coverage. A mask reads an incoming channel or an independent texture source. Adjust `low` and `high` to set the transition. Reverse them to invert it, or set them equal for a hard threshold.

| Modifier | Effect on the preceding steps |
| --- | --- |
| `mapping` | Resample at transformed UVs. Use integer scales and quarter turns in radians to keep tiles seamless. |
| `warp` | Distort UVs with two periodic noise fields. Strength is in texture repeats. |
| `mirror`, `polar` | Fold either axis or use radius and angle as coordinates. Polar mapping can introduce seams. |
| `mix` | Blend an independent field into a channel. The unit amount multiplies opacity. |
| `levels`, `route` | Levels stretches the chosen input interval to 0–1. Route maps 0–1 into a chosen output interval. |
| `terrace`, `bevel` | Quantize into steps with adjustable softness, or round sharp transitions. |
| `directionalBlur`, `slopeBlur` | Smooth along an angle or downhill along the local gradient. |
| `curvature` | Detect raised edges, cavities or both. Route the result into a channel such as occlusion. |
| `cracks`, `scratches`, `scatter`, `grain` | Cut fractures or scratches with subtract, raise scattered particles with add, or apply fine grain with overlay. |
| `ramp`, `colorAdjust` | Use increasing unit stops with sRGB byte colors, or adjust HSV hue, saturation and brightness. |
| `surface` | Set roughness and metalness, multiply height by relief and clamp it to 0–1. |

Move **Levels** above **Color ramp** to change the palette distribution. Move it below to adjust relief while keeping the colors. The baker derives normals from the final height.

Angles use radians and filter radii use UV repeats. Each active bevel, blur or curvature filter lazily caches a wrapped square input plane. Pass `{ resolution: 512 }` as the third argument to control detail independently of output size (default 256, range 1–4096). Each plane occupies `4 × resolution²` bytes. Custom index-dependent samplers receive the plane's row-major index during this pass. Partial UV transforms sample both the original and transformed coordinates, so long stacks of them can be expensive.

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

## Guide a camera or animate a rig

For a Y-up character facing negative Z, sample [Quadruped](examples/animation-quadruped.ts) with a stride in radians. Set gait to 0 for walk, 1 for trot and 2 for canter. Use intermediate values to blend. Scale lift by leg length. The [stag](demo/gpu/effects/sunstag/pose.ts) uploads this pose once per frame. For [oars](examples/animation-rowing.ts) pass phase in turns and use opposite signs on the two sides of the boat.

The camera and animation entries work on plain numbers and XYZ tuples. With Y up, a yaw and pitch of zero look down negative Z. Keep stateful tracks per camera. Feed them elapsed seconds and keep the unshaken pose for the next update.

```ts
import { CameraBoom } from 'slop3.js/camera/boom'
import { FocusTrack } from 'slop3.js/camera/tracking'

const boom = new CameraBoom({ distance: 4, step: .08, lift: .5, minimum: .3 })
const aim = { yaw: 0, pitch: 0 }
const focus = new FocusTrack(1.25, 4)
const eye = [0, 1.6, 0] as const
const dt = 1 / 60
const camera = boom.position(eye, [0, 0, -1], aim.yaw, dt, point => point[2] < 3) ?? eye
focus.step(dt, aim, camera, [1, 1.9, -3])
```

Replace the clearance callback with your world query. The [cable car](demo/gpu/effects/highpass/ride.ts) combines a surveyed target with an offset camera. For a walking rig, sample `strideAt` half a turn apart, scale the foot targets, then solve each knee with `twoBone`. The [clockwork rig](demo/gpu/effects/clockwork/rig.ts) also drives a slider and a blink track on the CPU.

## Use one scene with two renderers

[RendererSwitch](examples/render-backend.ts) owns one abort signal per session. Supply two functions that mount your renderers. A failed WebGPU setup starts the WebGL 2 function with the failure reason. A later call to `fallback(reason)` does the same after initialization. A WebGL failure rejects the operation so your app can show a still image or an error.

```ts
import { RendererSwitch } from 'slop3.js/render/backend'

const renderer = new RendererSwitch({
  webgpu: (signal, fallback) => startWebGPU(signal, fallback),
  webgl2: (signal, reason) => startWebGL2(signal, reason),
})
await renderer.select('performance')
console.log(renderer.active) // 'webgpu' or 'webgl2'
await renderer.select('fallback')
renderer.dispose()
```

Copy the [complete device example](examples/render-backend.ts) for high-performance adapter selection, device loss, late startup and a new canvas per API. Install cleanup on the signal and check it after asynchronous work. Rebuild your GPU resources from the same CPU scene. Your renderer decides resolution, samples and materials. The switch leaves them unchanged.

### Compile a WGSL pass for WebGL 2

Use a [native GLSL module](#use-webgl-2-fragment-shaders) when it matches your effect. For a shared shader, compose a full WGSL vertex and fragment program first. Install the optional compiler in your build environment.

```sh
npm install --save-dev naga-wasm@31.1.0
npx --no-install slop3 glsl material.wgsl --vertex vs --fragment fs > material.json
```

Read stdin with `-`. Entry points default to `vertex` and `fragment`. The command writes a single JSON object with GLSL ES 3.00 stages and reflected binding numbers. Pass that object to [glProgram](examples/webgl-program.ts). Build the binding function once, then call it before drawing. For example, with a uniform at 0, a texture at 1 and a sampler at 2, use `shader.bind([{ buffer }, { texture, target: gl.TEXTURE_2D }, { sampler }])`. Rebuild after context loss and dispose programs before replacing them.

Keep bindings in group 0 and check that the buffer layout matches std140. For generated intermediate textures use `--offscreen` to preserve WGSL row order. Canvas passes use the full drawing-buffer height. Supply known mip counts with `--levels sky=7`. The converter handles raw 2D depth loads with integer coordinates separately from comparison sampling. Keep these in separate shaders. Specialize override constants before conversion. Storage buffers, compute passes and render bundles require a renderer-specific implementation.

The [build script](tools/build-shaders.mjs) compiles the hero, model, texture and tile shaders and the 57 WGSL scenes. The compiler stays out of browser bundles. In a WGSL preview select Fallback and choose **Download GLSL passes** for the ordered array of programs used by that composition. The [WebGL stage](demo/gl/stage.ts) binds textures, uniforms and draw state. Without floating-point color attachments it normally uses RGBA8, which can clip bright highlights. The example code remains the original recipe.

[Light speed](demo/gpu/effects/velocity.ts) needs light above 1.6 for its heat distortion. On devices without float attachments it stores linear radiance divided by 8 and exposure divided by 2 in RGB10_A2 targets. Pass 8 as the final argument to `adaptScaled` and `heatHazeScaled` to recover the original scene units. Decode the old exposure before metering and encode the new value again. For floating-point textures use 1 for both scales. The original `adapt` and `heatHaze` functions still expect linear HDR input.

### Use a GLSL scene on WebGPU

Open [Photon run](https://frankhildebrandt.github.io/slop3.js/snippets/webgl/temporal-resolve/) and select **Performance**. When the status reads WebGPU, choose **Download WGSL passes**. The JSON contains the complete `fragment` program and optional `post` program, each with entry points `vertex` and `main`. Draw one triangle with three vertices per pass.

- Bind a 64-byte uniform at group 0, binding 0. The [frame writer](demo/gpu/effects/playback.ts) packs the drawing-buffer size, seconds and camera travel into the first four floats. The next four hold the two look offsets, focus and padding. Floats 8–11 hold the four controls scaled to 0–1. Reserve the last four for frame history.
- For a first pass with `volume`, bind its 3D texture at 1 and its linear sampler at 2. Use `r8unorm` and repeat for cloud noise or `rgba8unorm` and clamp for a light field. The [volume setup](demo/gl/volume.ts) shares the same bytes between WebGPU and WebGL 2.
- With a post pass, draw the first pass into a full-size `rgba8unorm` texture. Bind that texture at 1 and a linear clamp sampler at 2. Preserve alpha when it carries depth. The final pass already converts screen coordinates.
- If `historySeconds` is present, draw the first pass again at `time - historySeconds` with a separate uniform buffer. Bind that texture at 3. This gives the same shutter interval after pausing or seeking.

The [gallery compiler](tools/compile-wgsl.mjs) handles the fullscreen GLSL sources in this repository. Run `npm run shaders` after editing a scene. The [WebGPU player](demo/gpu/effects/translated.ts) imports only the requested scene's compiled passes. The public `webgl/*` imports still provide GLSL ES 3.00.

### Match geometry and renderer features

- [GlMeshBatches](examples/webgl-batches.ts) stores interleaved vertices and rebased indices once. Adjacent ranges coalesce in submission order. Sparse ranges use `WEBGL_multi_draw` when available and ordinary indexed draws otherwise. Choose the total capacities at creation and remove unused meshes.
- [GlVoxelSections](examples/voxel-webgl-sections.ts) reuses the WebGPU section format and frustum. Pass the same [0,w] depth projection on both paths. Call `clipPosition` in GLSL to remap the clip-space depth.
- [GlMultisample](examples/webgl-multisample.ts) selects a supported sample count for a color-only RGBA8 pass. Create the WebGL 2 context with `antialias: false` and let the pass own the multisample attachment.
- The Three.js previews select the r183 WebGL 2 backend in Fallback. Static meshes use instancing, the knot varies the draw range of a merged mesh and the planet uses ring geometry. Queue-specific upload counters and native pass hooks stay on WebGPU. Read the API badge and contract before copying a recipe.
- For Three.js on WebGL 2 without floating-point color attachments, set `outputBufferType: UnsignedByteType` on the renderer and pass `{ hdr: false }` to `FullscreenPasses` and `SkyProbe`. They default to half-float color. The multisampled depth helper in `FullscreenPasses` requires WebGPU.

## Use WebGL 2 fragment shaders

The 72 shader modules under `webgl/` provide GLSL ES 3.00. Most exports are source strings. Call `surfaceDetailGlsl(layout)` once to specialize the lookup for your atlas. You own the WebGL 2 context, shader header, uniforms, vertex shader, textures and framebuffer. All library functions use the `s3` prefix. This complete fragment shader draws a starfield with the aurora moving above it.

```ts
import { skyNoiseGlsl, auroraGlsl } from 'slop3.js/webgl/aurora'
import { starfieldGlsl } from 'slop3.js/webgl/starfield'

const fragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float seconds;
out vec4 pixel;
${skyNoiseGlsl}
${starfieldGlsl}
${auroraGlsl}
void main() {
  vec2 p = (gl_FragCoord.xy - size * .5) / size.y;
  vec3 ray = normalize(vec3(p.x, p.y + .26, 1.));
  vec3 stars = s3Starfield(p, ray.y, 1., 2.);
  vec3 glow = s3Aurora(ray, vec2(0., 1.), .24, seconds, .63, 2.);
  pixel = vec4(stars + glow, 1.);
}`
```

Pass the drawing buffer size in pixels and time in seconds. Evaluate derivatives before branching on values that differ between adjacent fragments. Supply a uniform rain detail level. Use a separate source texture for sharpening, rain and frost. Apply white balance to linear RGB and film stock and grain to display RGB.

Each [checked example](examples/webgl-aurora.ts) exports one or more ordered lists of source strings. Use a separate list for each shader stage or render pass. Include `skyNoiseGlsl` once before sky, wet ground or rain impact functions and `lensHashGlsl` once before lens drops and frost. The [observatory](demo/gl/observatory.ts) and [balloon valley](demo/gl/aerostat.ts) use [a small join helper](demo/gl/source.ts) to keep the first copy of each string. Pick individual exports for independent effects, such as `sheetGlowGlsl` without bolts or `analogFilmGlsl` without other film stocks.

### Share a landscape and its materials

* Store a Y-up height field in linear RG8, with the low byte in red. Clamp the map at its edges. Include `heightfieldGlsl` once. Add `heightSlopeGlsl` for central differences and `heightNormalGlsl` for unit normals. Use the same height offset and sample spacing for `terrainShadowsGlsl`. Give `s3TerrainSun` local XZ in metres, measured from the first sample centre. Apply the result to direct sunlight.
* Measure the XZ pixel footprint before branching. Combine `s3SnowSlope` with roof exposure, then use the alpha from `s3Snow` for both color and roughness. For mist, sample the actual floor in red and repeat a second noise texture.
* Use continuous UVs for the gradients of a repeating tile and for its tangent frame. Limit the parallax shift to the padded margin. For microdetail, include `microDetailGlsl` before `surfaceDetailGlsl(layout)`. The alpha byte at each tile coordinate selects the detail slot. Reserve slot zero for the lookup grid. Out-of-grid coordinates leave the material unchanged.
* For fireflies, keep the same clock, world positions and grid in the particle and lighting passes. Each grid cell uses the BA channels of two consecutive texels for XYZ and intensity. Include `swarmCellsGlsl` and `fireflyPulseGlsl` once per shader.

### Combine depth, lighting and camera effects

Start with a linear color target and its perspective depth attachment. Use the same projection for reconstruction and rendering. The snippets expect near at zero, far at one and UVs measured from the bottom left. Define `S3_DEPTH_ALPHA` before the first `viewDepthGlsl` to read packed depth from alpha. The small demos pack into RGBA8. Use a dedicated depth texture when accuracy matters.

* Compute `s3FaceNormal` before divergent branches or use `s3NormalAt` for the closest depth neighbor on each axis. Skip far pixels for contact shadows and indirect light. A half-resolution gather uses a step of two full-resolution texels. Composite in linear light before exposure.
* For light shafts, define a function taking a world position and returning visibility in [0, 1]. Define `S3_VOLUME_VISIBILITY` as its name before `volumeMarchGlsl`. Without a visibility function the full path receives light. Keep the camera, ray and sun in the same space.
* Reproject using `previousViewProjection * cameraWorld`. Resolve into a fresh target, swap history after the draw and invalidate it on a cut or resize. Skip the shutter for an invalid previous UV. Account for elapsed time when converting a shutter speed into a fraction of a frame.
* Meter weighted log luminance and its weight together in a floating-point target. Reduce both channels to 1×1 for whole-frame exposure. Smooth the multiplier or focus distance with `s3Adapt` and separate rise and fall rates. Feed the first valid value directly after a cut.
* Set `s3FocusLens` to a maximum blur radius in buffer pixels, reach in view units and foreground multiplier. Define `S3_FOCUS_LENS` before inclusion to bind an existing expression. For a cheaper gather set `S3_FOCUS_SAMPLES` to a positive integer before `depthOfFieldGlsl`. The default is 32.

### Compose a cloud bank, particles and terrain

Use [clouds](examples/webgl-volumetric-clouds.ts) with a 64³, single-level R8 noise field. Give `s3MarchCloud` a normalized view ray and 1–12 steps. A hit contains straight color, the distance to the first significant sample and the entry distance into the volume. Choose whether to mix in haze, composite over the sky or discard an empty hit before writing projected depth. For [sky veils](examples/webgl-sky-veils.ts) include the noise and star functions once.

For [weather](examples/webgl-weather-particles.ts), compute motion and wrap seeds in the vertex stage. Supply local quad coordinates to the fragment mask. The app supplies precipitation ceilings. Use [ocean grid](examples/webgl-ocean-grid.ts) for a centered grid with normalized coordinates from −0.5 to 0.5. Share the eye, grid dimensions and wave phases with its reflection.

For [terrain transitions](examples/webgl-terrain-blend.ts), read a filtered coverage mask and compare both meshes against the same per-pixel grain. Pass cell-centered coordinates to [light volume](examples/webgl-light-volume.ts). Apply [emission](examples/webgl-emissive-tiles.ts) in linear space using the tile origin and the width inside the gutter.

### Build a WebGL 2 scene

| Try it | Inputs and render order |
| --- | --- |
| [Wind carp](https://frankhildebrandt.github.io/slop3.js/#scene-windfish) · [source](demo/gl/windfish.ts) | Trace a bank from above through repeating 3D noise. Project a pearl veil onto the same sky before drawing the streamers. |
| [Icebreaker](https://frankhildebrandt.github.io/slop3.js/#scene-icebreaker) · [source](demo/gl/icebreaker.ts) | Wrap drifting seeds around the eye and shade snow crystals. Interpolate four displaced grid corners for the waves below the bow. |
| [Ember shrine](https://frankhildebrandt.github.io/slop3.js/#scene-pagoda) · [source](demo/gl/pagoda.ts) | Blend rock detail into the distant slopes, shade the steps from a voxel light field and animate the panes with two emissive tiles. |
| [Alpenglow](https://frankhildebrandt.github.io/slop3.js/#scene-ridge) · [source](demo/gl/ridge.ts) | Pack the mountain heights into RG. Trace the view and the light against the same field, then apply snow to the exposed slopes. |
| [True north](https://frankhildebrandt.github.io/slop3.js/#scene-compass) · [source](demo/gl/compass.ts) | Draw the dial and its relief into one texture. Trace the engraving from alpha and use the original coordinates for the patina and tangent frame. |
| [Night bloom](https://frankhildebrandt.github.io/slop3.js/#scene-lotus) · [source](demo/gl/lotus.ts) | Use a drifting red noise field for mist. Share a clock between a swarm and the pool of light it casts. |
| [Blue morpho](https://frankhildebrandt.github.io/slop3.js/#scene-morpho) · [source](demo/gl/morpho.ts) | Measure three focus patches in diopters, then gather a golden-angle disk using the packed depth. Meter the light around the subject. |
| [Photon run](https://frankhildebrandt.github.io/slop3.js/#scene-rush) · [source](demo/gl/rush.ts) | Draw two jittered views 1/60 s apart so paused frames are reproducible. Reproject the older image, clip its color to the local variance and limit streaks in viewport heights. |
| [Sun vault](https://frankhildebrandt.github.io/slop3.js/#scene-vault) · [source](demo/gl/vault.ts) | Reconstruct stone normals, trace contact shadows and gather reflected color. Sample the same window pattern along the light path. |
| [Manta passage](https://frankhildebrandt.github.io/slop3.js/#scene-mantas) · [source](demo/gl/mantas.ts) | Render the reef to a separate texture. Filter the crossing swells before branching. Use the same slopes to distort the mirror and the view through Snell’s window. |
| [Midnight tram](https://frankhildebrandt.github.io/slop3.js/#scene-metro) · [source](demo/gl/metro.ts) | Store linear light in RGB and positive view distance in alpha. Reflect the street once per pixel. Combine the result with wet pavement and rain splashes. The scene fits in one view unit. For greater distances use a floating-point texture. |
| [Jade atoll](https://frankhildebrandt.github.io/slop3.js/#scene-tides) · [source](demo/gl/tides.ts) | Read the depth chart in the red channel, attenuate the seabed using the round trip through the water, then add breaking waves and sun glints. |
| [Ring shadow](https://frankhildebrandt.github.io/slop3.js/#scene-orbit) · [source](demo/gl/orbit.ts) | Project the sun and occulting disc in the same coordinate system. Extract highlights into a separate target. Read that target for spectral ghosts and the horizontal streak. |
| [Tulip valley](https://frankhildebrandt.github.io/slop3.js/#scene-windmill) · [source](demo/gl/windmill.ts) | Start with distance opacity and add rain or ground mist. Keep blade roots fixed. Mask the light behind terrain and sails before accumulating shafts toward the sun. |
| [River lights](https://frankhildebrandt.github.io/slop3.js/#scene-lanterns) · [source](demo/gl/lanterns.ts) | Draw the flame, halo and sparks. Store local heat in alpha or use `s3HeatColumn` with a linear HDR image and depth. Distort the reflection in a separate pass. |

For a small effect, import a single stage. The [shaft mask](examples/webgl-light-shafts.ts) and its blur can run in different programs. The [particle trajectory](examples/webgl-fire-particles.ts) can run in a vertex shader with `fireColorGlsl` in the fragment shader. The bundle tests verify that each export can be used on its own.

## Compose weather and surface effects

The effect modules provide WGSL source strings and typed factories. The caller creates the pipeline and owns its textures. Include the shared sky functions once even when several effects use them.

```ts
import { auroraWgsl, skyNoiseWgsl } from 'slop3.js/webgpu/aurora'
import { moonWgsl } from 'slop3.js/webgpu/moon'
import { starfieldWgsl } from 'slop3.js/webgpu/starfield'

const sky = [skyNoiseWgsl, auroraWgsl, moonWgsl, starfieldWgsl].join('\n')
```

Append your entry points and pass the combined source to `device.createShaderModule`. The [polar scene](demo/gpu/effects/polar.ts) composes the three sky recipes. Evaluate derivative-based functions in uniform fragment flow. Supply unit viewing directions, time in seconds and world-space coordinates in consistent units.

For boats or physics, `swellSampler(settings)` works on the CPU alone. Use the same settings, unit wind direction, offsets and two phases in `oceanWaves(settings)` to keep displacement in sync. For a shared CPU noise volume, import `cloudNoise` by itself. It fills a 64³ byte array and leaves the ray marcher in the WebGPU chunk. The [ocean scene](demo/gpu/effects/ocean.ts) combines these waves with a noise volume, angular sky effects and a second pass for solar scattering.

### Pair CPU data with WebGPU shaders

- **Sky.** The [eclipse scene](demo/gpu/effects/solstice.ts) combines a solar disc with ice halos, cloud veils and horizon fog. `starfieldWgsl` already includes `skyCellsWgsl`. When composing starfield and veils together, include only `skyNoiseWgsl`, `starfieldWgsl` and `skyVeilsWgsl`, in that order.
- **Water.** Keep one [WindFrame](examples/animation-wind-frame.ts) per uninterrupted camera path. Share the direction, phase and wind offsets between [buoyancy](examples/animation-buoyancy.ts) and the [ocean grid](examples/webgpu-ocean-grid.ts). In shallow water, scale height by the chart weight and distance fade. Mirrored samples reverse both derivatives. See the [regatta](demo/gpu/effects/regatta/navigation.ts).
- **Lighting.** Rebuild [VoxelLightField](examples/lighting-voxel-field.ts) only when the volume or emitters change. Upload the result to a linear RGBA8 3D texture. In [the geode](demo/gpu/effects/geode.ts), direct light, a four-tap depth comparison and the light volume share one set of bindings. Use the returned alpha to attenuate the direct term.
- **Terrain.** [CoverageMask](examples/voxel-coverage.ts) separates exact occupancy from a filterable distance band. Batch changed cells before calling `update()`. The [atlas](demo/gpu/effects/terraces.ts) uses the band to vary vegetation and blends detailed surfaces into a height survey. Evaluate tangent-space derivatives before any conditional discard.
- **Materials.** Bake [tileable noise](examples/materials-tile-noise.ts) as R8 or [staged paths](examples/materials-stroke-mask.ts) as RGBA8. Keep masks linear. [Gilded porcelain](demo/gpu/effects/porcelain.ts) changes the stage through a uniform and reuses one mask, plus a cubemap with prefiltered mip levels.

### Work with light and glass

The [record player](demo/gpu/effects/vinyl.ts) applies white balance to linear light, then maps to display RGB. A second pass reads that image, sharpens the grooves, applies a film stock and adds grain. Each film stock has a separate export. For an individual look, import just `analogFilmWgsl` or another stock and call its WGSL function.

The [window](demo/gpu/effects/jetstream/window.ts) composes wet trails, ice and radial distortion before tone mapping. Pass the inner and outer sun radii explicitly to control the edge width. The [pool](demo/gpu/effects/tidepool/water.ts) keeps the specular lobe separate from sunlight visibility and tint. This lets a material supply its own roughness response.

## Combine surface and camera passes

- Share a height field between [wind-driven grass](examples/webgpu-wind-grass.ts) and [ground mist](examples/webgpu-ground-mist.ts) when their heights agree. The [meadow](demo/gpu/effects/meadow.ts) uses the spare channels for 64 firefly cells. The glow and the particles read the same positions.
- Bind landscape heights and tile layouts explicitly. The [caldera](demo/gpu/effects/caldera.ts) decodes a packed RG height texture. [The atrium](demo/gpu/effects/atrium.ts) uses a padded color atlas, a palette and material detail. Supply continuous UVs before wrapping for stable gradients.
- Use linear color and regular WebGPU depth. The [rainy street](demo/gpu/effects/district.ts) resolves depth before tracing reflections. The atrium gathers indirect light at reduced resolution and uses full-size depth to recover edges.
- For [temporal resolve](examples/webgpu-temporal-resolve.ts), bind the previous view-projection times the inverse current view-projection, including jitter. Reset on cuts, seek and resize. Run [exposure metering](examples/webgpu-auto-exposure.ts) into a 1×1 target. Alternate two histories for each pass to avoid reading the output of an active render pass. The [tunnel](demo/gpu/effects/velocity.ts) keeps both histories on the GPU.
- Heat haze, motion blur and depth of field return WGSL functions by default. When combining them in one lens, their `inline` forms share the depth lookup. The recipes specify the required locals and [the composition test](tools/check-effects.mjs) shows the order.

## Draw on WebGPU

The [two-triangle example](examples/webgpu-batches.ts) includes the WGSL shader, pipeline and command submission. Copy the example into your project, then use it with a configured canvas.

```ts
const scene = triangles(device, format)
const stats = scene.draw(context.getCurrentTexture().createView())
// stats.calls === 1, stats.triangles === 2
scene.dispose()
```

The vertex stride must match the storage layout of your WGSL `Vertex` including any padding. For voxels, supply `VoxelVertices.wgsl` before `MeshBatches.wgsl` and pass `VoxelVertices.byteStride` as `vertexStride`. Each page reuses its visibility table. Submit each camera's commands before drawing the next camera or freeing its meshes. Use opaque geometry because pages group draws by allocation.

Use [RenderPipelines](examples/webgpu-render-pipelines.ts) for a pass with one color attachment and optional depth. Create a cache per device. Describe the shader stages, layout and fixed state for each material variant once in the callback. `get(variant, target)` also keys on the color format, depth format and sample count, so a resize alone reuses the pipeline. When a pass has a depth attachment, the default comparison is `always` and depth writes are off. Set `depthStencil` on the variant to override those defaults. Call `clear()` when replacing shaders or layouts and on teardown. The application owns the render pass and textures.

## Integrate with Three.js

Use [rodBetween or beamBetween](examples/three-spans.ts) to connect endpoints. Pass the resulting geometry to [Assembly](examples/three-assembly.ts) with the material to use. Each distinct material object produces one mesh. Both `build()` and `joinParts()` consume their input geometries, even if merging fails. Keep shared templates separate or clone them first. Pass `'untextured'` to expand indices and drop UVs when combining plain solids. Dispose the resulting geometries and your materials when the model leaves the scene.

Build a [skin](examples/three-skin-geometry.ts) with four influences per vertex, then [bind a skeleton](examples/three-skeleton.ts) to the new mesh. List parents before children and pass absolute joint centers. Meshes can share the geometry. Give each independent pose its own skeleton. On same-frame pool reuse, `refreshSkeleton` preserves bones while replacing the owned matrix palette. Dispose the final skeleton for each mesh, then release shared geometry and materials after the last user.

The terrain [regions and coverage adapters](#stream-terrain-at-two-resolutions), box culling, surface geometry, geometry views, sky harmonics, planar reflection and temporal camera modules use public Three.js APIs and need no renderer to run. Use `new SurfaceGeometry(surface)` to share the typed arrays returned by `SurfaceBuffer.pack()`. When sharing packed geometry between WebGL and WebGPU, keep the original for WebGL and call `views.get(original)` for WebGPU. The cache tracks source disposal. Keep converted attributes immutable and dispose the cache at teardown.

Pass a world-space plane with a unit normal facing the visible side to [PlanarReflection](examples/three-planar-reflection.ts). The mirror camera keeps its own layers. Exclude the reflecting surface and call `update(source)` before each pass. With standard forward-depth WebGPU, `clipWebGPU(bias)` rebuilds the projection from the lens and places the near plane at the mirror. A small positive bias in world units keeps a strip behind the surface. Skip the pass if it returns false. With WebGL, set the renderer's clipping planes instead.

Use one [CameraHistory](examples/three-temporal-camera.ts) per view. Start each frame with an unmodified perspective projection, then call `jitterProjection(camera, width, height, frame)` with pixel dimensions and a zero-based frame number. Update the world matrices and call `history.update(camera, reprojection)` once. When it returns true, use the matrix to map current clip coordinates into the previous view. For a shader that starts from world coordinates, use `history.previousViewProjection` directly. Restore the camera projection after drawing and call `history.reset()` on cuts and resizes.

For an existing Three.js r183 WebGLRenderer, choose the smallest adapter that fits the pass.

- [ShaderFeature](examples/three-shader-feature.ts) chains a material patch and its program cache key. Give each feature a stable name. Apply it to the material and toggle it with `set`. Reapply after disposing and reusing a material.
- [ScreenPainter](examples/three-screen-pass.ts) draws to a separate texture or to the canvas. It restores `autoClear` and leaves the output bound. Dispose the painter, materials and render targets you create.
- [TemporalValue](examples/three-temporal-value.ts) adapts a scalar with two 1×1 half-float targets. Call `update(renderer, seconds)`, rebind `texture` and sample red. Reset on camera cuts. The meter settles immediately after a pause or a reset. The renderer must support half-float color attachments.

These three modules use the public WebGPURenderer and TSL APIs in `three@0.183.2`. The demos run with either renderer backend. Multisampled WebGPU depth resolution remains specific to WebGPU.

- Call [DirectionalShadows](examples/three-directional-shadows.ts) before drawing the scene. Mark casting meshes with `castShadow`, leave built-in shadow maps off and use `visibility` in the receiving material. Pass `false` for `redraw` while the light and casters stay fixed. If you already own the render object callback, filter casters and use `shadows.caster(material)` when the camera is `shadows.camera`.
- Share a [SkyProbe](examples/three-sky-probe.ts) across surfaces. Supply an inward-facing sky and update it with time in seconds. The probe borrows the geometry and material. It captures all six faces together and exposes the texture after a successful capture.
- Build [FullscreenPasses](examples/three-fullscreen-passes.ts) once per drawing-buffer size. Each `write(rgb)` reuses the older of two temporary targets. Reserve a dedicated `buffer()` for results used later. Use `resolveDepth(depthTexture)` to read sample zero from an MSAA target. Supply the final color conversion in `pass(rgba)`.

Dispose each module when the view closes. The other Three.js modules require an initialized WebGPU renderer from `three@0.183.2` and access backend internals specific to r183. Keep one owner for each hook and release it before disposing the renderer. TypeScript projects without WebGPU globals can install `@webgpu/types` and include it in their compiler types. Three.js users also need the matching `@types/three`.

## Verify a change

```sh
npm ci
npm run check
npm pack --dry-run
```

The checks compile the recipes, test the catalog and renderer contracts, and build individual consumer bundles. The bundle check rejects unexpected imports in the standalone modules and verifies that individual imports exclude unused range utilities, cube faces and normal calculations. Tests use GPU doubles and compare the frustum against Three.js. Run the triangle example on a WebGPU device when changing the storage layout.

Extracted from [Browsercraft](https://github.com/frankhildebrandt/browsercraft). Distributed under the [MIT license](LICENSE).
