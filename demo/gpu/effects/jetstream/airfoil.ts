export const airfoil = /* wgsl */ `
  fn panel(p: vec3f, uv: vec2f, sun: vec3f, ray: vec3f) -> vec3f {
    let s = uv.x;
    let t = uv.y;
    let seam = min(abs(s - .22), abs(s - .88));
    let crease = abs(fract(t * 6.3 + .18) - .5);
    let line = min(seam, select(.4, crease * .45, s < .22 || s > .88));
    let bright = vec3f(.78,.875,.99) * (.16 + .51 * u.knobs.w);
    let night = vec3f(.032,.051,.126);
    let skin = mix(bright * .24, bright, smoothstep(.03,.69,s));
    var color = skin * (.9 + .09 * cos(s * 11.));
    if (t > .81 || (s < .16 && t > .13)) { color = vec3f(.62,.037,.007) * (.24 + u.knobs.w); }
    if (t > .84 && t < .875) { color = vec3f(1.,.57,.11); }
    if (s < .056 || s > .978) { color = night; }
    color = mix(night, color, smoothstep(.0, .012, line));
    let bolt = vec2f(fract(t * 67.) - .5, (seam - .018) * 9.);
    if (length(bolt) < .086) { color *= .38; }
    let normal = normalize(vec3f(-.2 * cos(s * 3.142), 1., -.016));
    let highlight = pow(saturate(dot(reflect(ray,normal),sun)),32.);
    let stripe = exp(-27. * abs(s - .89)) + .48 * smoothstep(.77,.88,s);
    return color + vec3f(1.,.48,.14) * (highlight + stripe * .36) * u.knobs.w
      + hash(floor(p.xz * 109.)) * .012;
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let uv = screen(frag.xy);
    let narrow = 1. - smoothstep(.79,1.39,u.size.x/u.size.y);
    let roll = .06 * sin(u.time * .37) + .16 * (u.travel - .5) + .063 * u.look.x;
    let aim = mat2x2f(cos(roll),sin(roll),-sin(roll),cos(roll)) * uv;
    let ray = normalize(vec3f(aim.x + .057 * u.look.x, aim.y - .069 - .035 * u.look.y, 1.01 - .24 * narrow));
    let sun = normalize(vec3f(-.214 + .072 * narrow, -.108 + .349 * u.knobs.w, 1.));
    let origin = vec3f(0.,1.28 + .13 * u.look.y + .066 * sin(u.time * .7),0.);
    let slope = .028 + .009 * sin(u.time * 1.29);
    let d = origin.y / max(.002, slope * ray.z - ray.y);
    let p = origin + ray * d;
    let z = (p.z - 1.6) / 11.3;
    let cx = mix(-2.13,3.21,z);
    let x = (p.x - cx) / mix(3.1,.76,clamp(z,0.,1.)) + .5;
    let winglet = origin + ray * (12.9 / ray.z);
    let h = winglet.y - 12.9 * slope;
    let fin = (winglet.x - 3.21 - h * .41) / (.76 - .209 * h);
    var color = vec3f(0.);
    if (z >= .0 && z <= 1. && abs(x - .5) < .5) {
      color = panel(p, vec2f(x,z),sun,ray);
    } else if (h >= -.007 && h < 1.97 && abs(fin) < .5) {
      color = vec3f(.52, .019,.011) * (.27 + u.knobs.w * .83);
      if (abs(h - .93 - fin * .55) < .22) { color = vec3f(1.,.56,.061); }
      if (abs(fin) > .46) { color = vec3f(.18,.034,.029); }
    } else {
      color = atmosphere(ray,sun);
    }
    let beacon = length((winglet.xy - vec2f(2.84,12.9*slope)));
    let blink = pow(.5+.5*cos(u.time * 5.42),25.);
    color += blink * vec3f(2.,.94,.65) * exp(-beacon * 13.);
    return vec4f(color * .81, 1.);
  }
`
