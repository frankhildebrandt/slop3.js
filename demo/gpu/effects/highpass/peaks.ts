export const peaks = /* wgsl */ `
  fn alps(p: vec2f, layer: f32, light: vec3f) -> vec3f {
    let x = p.x + layer * 3.17;
    let ridge = abs(fract(x * 1.43 + .56 + .09 * noise(vec2f(x * 9., layer))) - .5);
    let high = .28 - .61 * ridge + (grit(vec2f(x * 21., layer)) - .5) * .13 - .15 * layer;
    let d = high - p.y;
    if (d < 0.) { return light; }
    let strata = vec2f(x - .36 * p.y, p.y + .16 * x);
    let rough = grit(strata * vec2f(53., 16.));
    let slope = grit(strata * vec2f(16., 6.)) * .62 + .38 * rough;
    let sunward = smoothstep(.48, .56, slope + sin(x * 34. + p.y * 17.) * .15);
    let white = smoothstep(.42, .57, p.y + .21 * layer + rough + .14 * sin(x * 49.) - .23);
    let blue = mix(vec3f(.084, .136, .29), vec3f(.58, .71, .86), white);
    let gold = mix(vec3f(.46, .27, .27), vec3f(1.17, .89, .68), white);
    let faceColor = mix(blue, gold, sunward) * (.72 + rough * .45);
    let veil = saturate(.2 - .14 * layer + d * 1.4);
    return mix(faceColor, mix(vec3f(.98, .68, .61), vec3f(.63, .72, .8), layer), veil);
  }

  fn forest(p: vec2f, layer: f32, base: vec3f) -> vec3f {
    let side = select(-1., 1., layer == 1.);
    let x = p.x + (rig.track - 10.) * (.02 + layer * .024) - layer * 2.52;
    let slope = side * p.x * .25 - layer * .093 - .16 + (grit(vec2f(5. * x, layer)) - .5) * .14;
    let scale = 100. / (1. + layer * 1.55);
    let r = hash(vec2f(floor(x * scale), layer));
    let h = (2. + 2.35 * r) / scale;
    let y = (p.y - slope) / h;
    let w = abs(fract(x * scale) - .5);
    let tree = (1. - y) * .5 + .11 * (1. - fract(y * 7.));
    if (y > 1. || (y > 0. && w > tree)) { return base; }
    let green = mix(vec3f(.09, .22, .32), vec3f(.014, .056, .12), layer * .48);
    let snow = .3 * smoothstep(.58, .98, fract(y * 7.)) * smoothstep(.18, .67, y);
    return green + snow + vec3f(.33, .38, .47) * saturate(-p.y - .1) * (1. - layer * .46);
  }

  fn highlands(ray: vec3f) -> vec3f {
    let p = vec2f(atan2(ray.x, -ray.z) + .42, asin(clamp(ray.y, -1., 1.)));
    let sun = vec2f(-.29, .157);
    let d = length(p - sun);
    let cloud = grit(p * vec2f(4., 32.) + vec2f(.026 * u.time, 12.));
    let dawn = mix(vec3f(1.16, .76, .51), vec3f(.18, .4, .68), smoothstep(.03, .43, p.y));
    var sky = mix(dawn, vec3f(.99, .8, .74), .72 * smoothstep(.45, .8, cloud));
    sky += vec3f(.55, .32, .11) * exp(-d * 6.) + vec3f(1.6) * (1. - smoothstep(.045, .047, d));
    sky = alps(p + vec2f(.002 * rig.track, 0.), 0., sky);
    sky = alps(p + vec2f(.005 * rig.track - .29, 0.), 1., sky);
    let fog = exp(-abs(p.y + .13 + .16 * (cloud - .5)) * 12.);
    sky = mix(sky, vec3f(.96, .83, .77), .72 * fog);
    for (var i = 0; i < 3; i++) { sky = forest(p, f32(i), sky); }
    return sky + vec3f(.83, .35, .11) * exp(-6. * d);
  }
`
