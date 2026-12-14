import { crystals } from './shards.js'

export function gemstones(mirror: boolean) {
  return crystals + /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) j: u32) -> Shard {
    var s = prism(i, j);
    let world = s.world * vec3f(1., ${mirror ? '-1.' : '1.'}, 1.);
    s.clip = projection() * worldToView(caveCamera()) * vec4f(world, 1.);
    return s;
  }

  @fragment fn fragment(s: Shard) -> @location(0) vec4f {
    let p = s.world;
    if (p.y < 0.) { discard; }
    let v = normalize(caveCamera()[3].xyz - p);
    let normal = normalize(cross(dpdx(p), dpdy(p)));
    let n = select(-normal, normal, dot(v, normal) > 0.);
    let r = reflect(-v, n);
    let glow = illuminate(p, n);
    let edges = abs(fract(s.facet.x) - .5);
    let wire = smoothstep(.5 - max(.008, fwidth(s.facet.x) * .94), .5, edges);
    let fresnel = pow(saturate(1. - dot(v, n)), 3.);
    let h = s.facet.y;
    let crown = smoothstep(.76,.83,h);
    let core = (1. - smoothstep(.0,.48,edges)) * (1. - smoothstep(.65,.9,h));
    let gem = mix(vec3f(.35,.035,.82), vec3f(.041,.63,1.), smoothstep(.28,.9,s.tag.y));
    let tint = select(gem, vec3f(.49,.062,1.), s.tag.x < 1.);
    let pulse = 1. + .22 * sin(u.time * 1.25 + s.tag.x);
    let fire = pow(saturate(sin(dot(p,vec3f(2.,6.,3.)) + r.y * 6.)), 8.);
    let caustic = pow(saturate(cos(dot(r, vec3f(7., 2., 11.)) + h * 4.)), 16.);
    let plane = sin(s.facet.x * 4.2 - h * 2.9 + dot(r, vec3f(3.,4.,6.)));
    let inclusion = smoothstep(.05,.07,plane) * .35 + .4 * smoothstep(.78,.8,plane);
    let rim = .14 + .8 * fresnel + .6 * crown + 1.9 * wire;
    var color = glow * (tint * .36 + .046) * (.2 + inclusion + caustic * .63);
    color += tint * pulse * (core * (.23 + inclusion * .51) + .068 * fire + rim * .48);
    color += vec3f(.51,.82,1.23) * (pow(saturate(dot(r, normalize(vec3f(.19,.45,-.82)))), 62.) * 3. + caustic * .46);
    color += glow * (.032 + .53 * wire + .31 * fresnel);
    if (s.tag.x >= 137.) {
      let strata = skyCloud(p.xy * .9 + p.z * .16, 0.);
      color = mix(vec3f(.012,.017,.053), color, .012 + .068 * strata * strata);
      color += vec3f(.047,.008,.117) * (1. - smoothstep(.04, .49, strata));
    }
    let haze = smoothstep(13., 29., length(caveCamera()[3].xyz - p));
    color = mix(color, vec3f(.017,.009,.068), haze);
    return vec4f(color, 1.);
  }
`
}
