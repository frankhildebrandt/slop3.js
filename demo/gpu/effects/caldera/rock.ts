import { reliefShadow } from '../../../../examples/webgpu-terrain-shadows.js'
import { atmosphere } from '../../../../examples/webgpu-aerial-perspective.js'
import { magma } from '../../../../examples/webgpu-emissive-tiles.js'

export const rock = [...reliefShadow, ...atmosphere, ...magma, /* wgsl */ `
  @group(0) @binding(1) var terrain: texture_2d<f32>;
  @group(0) @binding(2) var linear: sampler;
  struct Stone {
    @builtin(position) position: vec4f,
    @location(0) world: vec3f,
    @location(1) material: vec2f
  }

  @vertex fn mesh(@builtin(vertex_index) index: u32) -> Stone {
    let tile = index / 6u;
    let xy = vec2i(i32(tile % 256u), i32(tile / 256u)) + vec2i(corner(index)*.5+.5);
    let data = textureLoad(terrain, xy, 0);
    let height = dot(data.rg,vec2f(255.,65280.)) - 16.;
    let world = vec3f(vec2f(xy)*2.-256., height).xzy;
    return Stone(mountainClip(world), world, data.ba);
  }

  @fragment fn fragment(in: Stone) -> @location(0) vec4f {
    let p = in.world;
    let n = normalize(cross(dpdy(p),dpdx(p)));
    let sun = sunlight(p, lightDir(), terrain, linear);
    let grazed = max(0., dot(n, lightDir()));
    let lava = in.material.x;
    let river = p.xz * vec2f(.14,.04) - vec2f(0.,u.time*.11);
    let crack = fbm(river + vec2f(p.y*.012,0.));
    let grit = noise((p.xz + vec2f(.47,p.y)) * 2.3) * .34 + .66*noise(p.xy*.57);
    let strata = fbm(p.xz*.44 + vec2f(p.y*.067, p.y*.163));
    let plates = fbm(river*3. + vec2f(1.8*crack,5.*crack));
    let hot = smoothstep(.31,.54,lava + (crack-.5)*.69 + (grit-.48)*.49);
    let veins = 1. - smoothstep(.025,.17,abs(plates-.45));
    let crust = .12 + .53*smoothstep(.26,.67,crack + .19*sin(9.*crack + river.y*2.)) + veins*.41;
    let glow = hot * crust * u.knobs.z;
    let basalt = vec3f(.033,.027,.044) * (.12 + .28*in.material.y + .68*strata)*(.56+grit);
    let sky = vec3f(.048,.077,.12) * (.36 + n.y*.64);
    let rim = vec3f(1.,.41,.14) * grazed * sun * (.12 + .65*strata) * (.46 + .64*grit);
    let heat = (vec3f(2.5,.025,.004) + vec3f(2.,1.36,.17) * glow * glow) * lavaLight(river, u.time);
    let stone = basalt * (.29 + sky * 12. + rim * 14.) + rim * pow(saturate(1.-n.y),4.)*.43;
    let embers = lava * (1.-hot*.7) * vec3f(.41,.022,.003) * u.knobs.z;
    let air = veil(craterCamera()[3].xyz,p,vec2f(u.time*.07,0.),u.knobs.y);
    let distanceTint = mix(vec3f(.11,.054,.13),vec3f(.2,.057,.073),sun);
    let color = mix(distanceTint,stone + embers + heat * glow,air);
    let red = exp(-length(p - vec3f(0.,111.,-36.)) * .032);
    return vec4f(color + red*vec3f(.64,.062,.007)*u.knobs.z,1.);
  }
`].join('\n')
