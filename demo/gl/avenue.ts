/** Recessed shop fronts, hanging neon signs and an elevated skyline in view space. */
export const avenue = /* glsl */ `
  const vec3 rose = vec3(1.,.016,.17);
  const vec3 ice = vec3(.013,.77,1.);
  const vec3 violet = vec3(.087,.042,.19);

  vec3 skyline(vec2 p) {
    float cloud = s3CloudShape(p * 6. + time * .018, 0.);
    vec3 sky = mix(vec3(.51,.10,.39), vec3(.011,.012,.108), smoothstep(.02,.51,p.y));
    sky += vec3(.14,.13,.31) * cloud;
    vec2 moon = p - vec2(.013,.285);
    sky += vec3(.67,.27,.36) * falloff(moon * 9.);
    sky = mix(sky, vec3(1.,.82,.64), ink(length(moon) - .067));
    for (int i = 0; i < 3; i++) {
      float layer = float(i);
      vec2 q = p * vec2(1.,.7) * (29. - layer * 5.) + vec2(12.91 * layer,0.);
      float id = s3Hash(vec2(113.,floor(q.x)));
      float roof = .055 + (.18 * id + .16 * abs(p.x)) * (1. - .35 * layer);
      float tower = max(abs(fract(q.x) - .5) - .028, p.y - roof - .033);
      float city = min(p.y - roof,tower);
      float lit = s3Hash(floor(q * 7.));
      vec2 pane = fract(q * 7.) - .5;
      float glass = step(.67,lit) * step(max(abs(pane.x),abs(pane.y)*1.45),.31);
      vec3 wall = violet * (1.14 - .33 * layer) * (.94 + id);
      wall += mix(ice,rose,id) * glass * .34;
      wall += rose * falloff(vec2(fract(q.x) - .5, p.y - roof - .033) * vec2(12.,340.));
      sky = mix(sky,wall,ink(city));
    }
    return sky;
  }

  vec3 shops(vec2 cell, float side) {
    float bay = floor(cell.x + .001);
    float id = s3Hash(vec2(bay, side));
    vec2 q = vec2(fract(cell.x) - .5,cell.y);
    vec3 tone = mix(rose, ice, step(.46,id));
    if (mod(bay, 4.) == 2.) tone = amber;
    float shutter = step(.18,fract(cell.y * 22.));
    float window = step(.09,q.y) * step(q.y,.64) * step(abs(q.x),.44);
    float sill = abs(q.y - .77);
    float fascia = step(.68,q.y) * step(q.y,.89) * step(abs(q.x),.49);
    float strip = step(.12,fract(cell.x * 11.));
    float doors = step(abs(q.x), .39) * step(.33,abs(fract(cell.x * 4.)));
    vec3 color = vec3(.012,.005,.031) + tone * (.18 * window * shutter + .27 * fascia);
    color *= .54 + .46 * step(.06,fract(cell.x * 3.));
    color += mix(vec3(1.,.32,.08),tone,.38) * window * (.81 - .68 * q.y) * (.3 + .7 * doors);
    color += tone * (exp(-sill * 6.) * .6 + .72 * fascia * strip);
    color += vec3(.98,.56,.32) * exp(-abs(q.y - .647) * 140.);
    color *= 1. - .7 * window * step(.95,fract(cell.x * 4.));
    color += tone * .21 * exp(-abs(q.y - .08) * 13.);
    vec2 panes = vec2(cell.x * 6.,cell.y * 4.);
    vec2 rect = abs(fract(panes) - .5);
    float light = s3Hash(floor(panes));
    color += step(1.,cell.y) * step(.56,light) * tone *
      step(rect.x,.35) * step(rect.y,.24) * (.16 + .2 * light);
    return color * (.36 + .64 * smoothstep(.002,.14,q.y));
  }

  vec4 signpost(vec4 wall, vec2 p, float side, float distance, float index) {
    float scale = lens / distance;
    vec2 coord = vec2(abs(p.x),p.y) / scale;
    float center = mix(.173, .29, step(0.,-side));
    vec2 q = coord - vec2(center, .153 + .022 * cos(index * 8.));
    vec3 hue = mix(ice,rose, step(.5,fract(index * .419 + side * .283)));
    vec2 body = vec2(.028,.088);
    float d = box(q,body) - .003;
    if (d > .15 || distance > wall.a + .08) return wall;
    vec3 paint = hue * .16 + vec3(.026,.003,.025);
    vec2 u = q * 65.;
    float glyph = abs(length(u - vec2(0.,3.5)) - 1.13) - .145;
    float bottom = box(u - vec2(0.,-4.65),vec2(1.,.10));
    float stem = line(u,vec2(.72,1.7),vec2(-.63,-.57)) - .12;
    float slash = line(u,vec2(-.87,.92),vec2(.86,.92)) - .13;
    float square = abs(box(u - vec2(0.,-2.6),vec2(.74,.75))) - .13;
    glyph = min(min(stem,slash),min(glyph,min(square,bottom))) / 65.;
    if (mod(index + side, 3.) == 1.) {
      float orbit = abs(length(u * vec2(1.,.71)) - 1.09) - .122;
      float chevron = abs(abs(u.y) - 3.06 - .8 * abs(u.x)) - .18;
      glyph = min(orbit, max(chevron, abs(u.x) - 1.)) / 65.;
    } else if (mod(index + side, 3.) == 2.) {
      float zig = abs(box(turn(.785) * vec2(u.x,mod(u.y + 1.8,3.6) - 1.8),vec2(.89))) - .13;
      glyph = max(zig, abs(u.y) - 5.) / 65.;
    }
    float stroke = min(glyph, abs(d + .002) - .001);
    paint += (hue + vec3(.29,.28,.26)) * ink(stroke * scale);
    wall = mix(wall,vec4(paint,distance),ink(d * scale));
    wall.rgb += hue * (.52 * exp(-abs(stroke)*332.) + .21 * exp(-abs(d)*49.));
    return wall;
  }

  vec4 city(vec2 p) {
    vec4 scene = vec4(skyline(p), 1.);
    float side = sign(p.x);
    float distance = (side < 0. ? .34 : .23) * lens / max(.001,abs(p.x));
    if (distance < 1.) {
      vec2 cell = vec2(distance,p.y * distance / lens + eye) * 8.;
      vec3 color = shops(cell,side);
      scene = vec4(mix(color,scene.rgb,.83 * pow(distance,2.)),distance);
    }
    for (int i = 3; i >= 0; i--) {
      float n = float(i);
      scene = signpost(scene, p, side, .292 + n * .18, n);
    }
    for (int i = -2; i <= 1; i++) {
      float offset = i == -1 ? .008 - track() : .11 * float(i) - .018;
      float wire = abs(p.x - offset * (p.y / .185));
      scene.rgb = mix(scene.rgb,trim,.8 * ink(max(wire - .0011,.019 - p.y)));
    }
    scene.rgb += violet * (.5 + .43 * sin(p.x * 14.)) * exp(-abs(p.y) * 11.);
    return scene;
  }
`
