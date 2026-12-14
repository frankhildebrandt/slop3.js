export const silk = /* wgsl */ `
  fn thread(x: f32, y: f32) -> vec3f {
    let braid = sin(y * 139. + x * 72.) * .5 + .5;
    let shine = exp(-abs(x + .007) * 75.);
    return mix(vec3f(.26,.005,.019), vec3f(1.36,.042,.009), shine * .79 + braid * .21);
  }

  fn tassel(pos: vec2f, base: vec3f) -> vec3f {
    let angle = .12 * sin(u.time * 1.4 + pos.x);
    let tail = turn(angle) * vec2f(abs(pos.x) - .946, pos.y - .014);
    let hang = tail.x - .024 * sin(tail.y * 5.);
    let gold = vec3f(1.,.46,.066);
    var color = base;
    let spread = .051 + .09 * max(0.,-tail.y-.4);
    let threadEnd = -.934 + sin(hang * 239.) * .03;
    if (abs(hang) < spread && tail.y < -.31 && tail.y > threadEnd) {
      let shine = cos(hang / spread * 1.82) * .55 + .45;
      color = vec3f(.91,.015,.008) * shine * (.66 + .35 * sin(hang * 319. - tail.y * 7.));
      if (abs(tail.y + .426) < .016 || abs(tail.y + .39) < .012) { color = gold * shine; }
    }
    if (abs(hang) < .021 && tail.y > -.38 && tail.y < .161) { color = thread(hang, tail.y); }
    let bead = (tail + vec2f(.022,.239)) * 11.8;
    let radius = length(bead);
    if (radius < 1.) {
      let n = vec3f(bead, sqrt(max(0.,1.-radius*radius)));
      color = gold * (.26 + .81 * abs(n.y - n.z * .44) + 1.56 * pow(max(0.,dot(n,normalize(vec3f(-.5,.4,1.)))),19.));
      if (length(bead - vec2f(0.,-.32)) < .134 || abs(bead.y + .32) < .035) { color *= .1; }
    }
    let curl = smoothstep(.115,.74,pos.y) * (.27 + .27 * sin(pos.y * 5. - .3 + u.time * .19));
    let cord = abs(pos.x) - .968 - curl;
    if (abs(cord) < .028 && pos.y > .074) { color = thread(cord, pos.y); }
    let knot = abs(length(tail * vec2f(.82,1.)) - .121);
    if (knot < .026) { color = thread(knot, atan2(tail.y,tail.x)); }
    return color;
  }

  fn backdrop(p: vec2f) -> vec3f {
    let radial = length(p);
    let angle = atan2(p.y,p.x);
    let q = p * 3.2;
    let pattern = min(length(fract(q) - .5),length(fract(q + .5) - .5));
    let arcs = pow(saturate(cos(pattern * 54.)), 9.);
    let base = mix(vec3f(.025,.002,.019), vec3f(.25,.017,.035), exp(-radial * .83));
    let gold = vec3f(1.43,.54,.096) * (.58 + .35 * sin(angle * 4. + .57 * u.time));
    let hue = vec3f(.078,.008,.009) * arcs;
    var color = base + hue + vec3f(.22,.011,.012) * exp(-abs(radial - 1.159) * 6.);
    if (radial < 1.136) {
      color = mix(vec3f(.009,.034,.049),vec3f(.077,.017,.019), .5 + .5 * p.y);
      color += vec3f(.003,.023,.027) * arcs;
      let rays = .5 + .5 * cos(angle * 164. + .031 * u.time);
      color += rays * gold * .143 * smoothstep(.74,1.08,radial);
    }
    let frame = stroke(radial - 1.136,.018) + stroke(radial - 1.19,.003);
    return mix(color, gold, frame);
  }
`
