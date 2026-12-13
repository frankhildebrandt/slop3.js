import { grass } from '../../../../examples/webgpu-wind-grass.js'
import { swarm } from '../../../../examples/webgpu-firefly-light.js'

/** Three segments per blade retain the silhouette as the tips sweep across the meadow. */
export const blades = [...grass, ...swarm, /* wgsl */ `
  @group(0) @binding(1) var habitat: texture_2d<f32>;
  struct Blade { @builtin(position) position: vec4f, @location(0) rgb: vec3f, @location(1) side: f32 }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Blade {
    let camera = meadowCamera();
    let key = vec2f(f32(id % 256u),f32(id / 256u));
    let n = hash(key);
    let f = hash(key + 5.2);
    let root = vec3f((key.x + (n-.5)*4. - 128.) * .078, 0., 7. - (key.y + (f-.5)*3.) * .104);
    let tuft = sin(root.x*1.3 + root.z*.5)*cos(root.z*1.42);
    let path = abs(root.x - sin(root.z*.71)*.88);
    let clump = sin(root.x*7. + root.z*2.) * sin(root.z*4.5 + root.x);
    let length = .29 + n*n*.39 + .14*tuft + .07*clump;
    let size = length * mix(.32, 1.18, smoothstep(.11, 1.4, path));
    let shape = vec3f(size, f * 6.283, .023 + n*.024);
    let st = corner(i);
    let t = (f32(i / 6u) + st.y*.5 + .5) / 3.;
    let point = vec3f(st.x * (1.-t*t), t, 0.);
    let wind = vec2f(1., .23) * u.knobs.x;
    let offset = blade(point, root, shape, camera[3].xyz, wind, u.time, 22., 0., vec2f(-20.), habitat);
    let world = root + offset.xyz;
    let end = grassTip(root, shape, camera[3].xyz, wind, u.time, habitat);
    let shine = pow(max(0., dot(normalize(end-root), normalize(vec3f(.48,1.,.2)))),11.);
    let mint = vec3f(.036, .152, .105) * (1. + shine*1.5 + f*.29);
    let cool = mix(vec3f(.092,.033,.17), mint, smoothstep(-.93,.47,tuft + n));
    let red = smoothstep(.51, .94, clump) * step(.52, n);
    let color = mix(cool, vec3f(.6,.11,.21), red*t*t);
    let glow = meadowLight(world, camera[3].xyz, u.time, u.knobs.y * 5.2, habitat);
    let clip = projection() * worldToView(camera) * vec4f(world, 1.);
    return Blade(clip, (color + glow) * (.11 + t*t) * (.45 + f), st.x);
  }

  @fragment fn fragment(in: Blade) -> @location(0) vec4f {
    return vec4f(in.rgb * (1. - abs(in.side) * .37), 1.);
  }
`].join('\n')
