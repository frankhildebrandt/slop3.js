export const water = /* wgsl */ `
  fn ripple(p: vec2f) -> vec3f {
    let t = u.time;
    let current = skyCloud(p * 1.45 + vec2f(.0, -.39 * t), .6);
    let d = p + vec2f(-.97, 2.79);
    let ring = .069 * cos(20. * length(d) - 5.7 * t) * exp(-.37 * length(d));
    let small = vec2f(sin(21.*p.x+6.*current+t), cos(15.*p.y+6.*current-1.7*t));
    let bump = (current - .5) * vec2f(.27,-.2) + ring * normalize(d + .001) + small * .036;
    return normalize(vec3f(bump.x, 1., bump.y));
  }

  fn pond(p: vec3f, eye: vec3f, uv: vec2f) -> vec3f {
    let n = ripple(p.xz);
    let view = normalize(eye - p);
    let facing = saturate(dot(n, view));
    let ray = refract(-view, n, 1. / waterIndex(1.6 * u.knobs.w));
    let sun = normalize(vec3f(-.493,.831,-.742));
    let glint = sparkle(n,view,sun,u.knobs.y);
    let edge = length(p.xz * vec2f(.92,1.)) + skyCloud(p.xz * 1.36, .7) * .67;
    let shelf = 1. - smoothstep(2.04,3.28,edge);
    let depth = (.59 + 6.7 * u.knobs.x) * shelf;
    let stonesAtEdge = stones(p.xz * 1.26);
    let border = edge - 3.34 + .39 * stonesAtEdge.w;
    if (border > .0) {
      let wet = smoothstep(.0,.137,border);
      let bank = stonesAtEdge.rgb * (.28 + .71 * wet) * (1. - .71 * smoothstep(3.55, 4.98, edge));
      return bank + vec3f(.037,.077,.053) * exp(-35. * border);
    }
    let jet = exp(-1.89 * length(p.xz + vec2f(-.97,2.79)));
    let eddy = .66 * smoothstep(2.27,3.3,edge) + 1.83 * jet;
    let whirl = .39 * vec2f(skyNoise(p.xz * 4.3 + u.time * .24), skyNoise(p.xz * 2.8 - u.time * .38));
    let curl = p + vec3f(whirl.x, .0, whirl.y) + .58 * n;
    let foam = whitewater(curl, u.time, depth, eddy) * u.knobs.z;
    let path = throughWater(uv, u.time, 2.8 * u.knobs.w, facing);
    let slope = ray.xz / max(.16, -ray.y) + path.xy * 8.;
    let bottom = p.xz + slope * min(2.2,depth);
    let bed = stones(bottom * 3.2);
    let albedo = mix(vec3f(.014,.12,.156), bed.rgb, .46);
    let floor = poolLight(albedo,vec3f(bottom.x,-depth,bottom.y), n, 2.58, u.time);
    let water = lagoon(depth,facing,glint.a,foam);
    var col = mix(floor, water.rgb, water.a * .77) * vec3f(.41,.73,.91);
    col *= .39 + .61 * smoothstep(.0,.31,-border);
    col = school(p.xz, slope, col);
    let reflected = reflect(-view,n);
    let leaves = skyCloud(reflected.xz * 6.17 + .014 * u.time, .66);
    let sky = mix(vec3f(.014,.094,.089), vec3f(.43,.74,.94), smoothstep(.32,.62,leaves));
    let shine = .18 * (1. - path.z) + glint.a;
    col = mix(col, sky, shine * .61) + glint.rgb * glint.rgb * .49;
    let lace = smoothstep(.28,.65,skyNoise(p.xz*19. + u.time*.6));
    col = mix(col, vec3f(.84,1.,.98), saturate(foam * (.38 + .89 * lace) + jet * lace * u.knobs.z));
    let bubbles = abs(length(fract(p.xz*17. + n.xz + vec2f(.0,-u.time))-.5)-.21);
    col += (.25 + jet) * foam * (1. - smoothstep(.0,.052,bubbles));
    return lilies(p.xz, col);
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let turntable = .66 * (u.travel - .5) + .24 * u.look.x + .13 * sin(.33*u.time);
    let dir = vec2f(sin(turntable),cos(turntable));
    let eye = vec3f(3.27 * dir.x, 5.04 + u.look.y * .39 - u.travel * .32, 3.27 * dir.y);
    let front = normalize(-eye);
    let right = normalize(cross(front,vec3f(0.,1.,0.)));
    let uv = screen(frag.xy) * max(1., .86 * u.size.y / u.size.x);
    let ray = normalize(front * 1.24 + uv.x * right + uv.y * cross(right,front));
    let p = eye - ray * (eye.y / ray.y);
    let lit = pond(p,eye,frag.xy/u.size);
    return finish(film(lit * .82) * vec3f(.99,1.02,1.01),frag.xy);
  }
`
