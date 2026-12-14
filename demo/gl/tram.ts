/** An overhead contact, a row of side windows and the rounded front of the approaching car. */
export const tram = /* glsl */ `
  const vec3 trim = vec3(.008,.009,.035);
  const vec3 amber = vec3(1.,.49,.105);

  float routeSign(vec2 p) {
    vec2 zero = p + vec2(.0051, 0.);
    float loop = abs(box(zero, vec2(.0021,.0045)) - .0012) - .0009;
    float seven = min(line(p, vec2(.0018,.0057), vec2(.0087,.0057)),
      line(p, vec2(.0087,.0057), vec2(.0039,-.0056))) - .0011;
    return min(loop, seven);
  }

  vec3 cabin(vec2 q, float scale) {
    vec2 w = vec2(abs(q.x), q.y);
    float curve = q.x * q.x * 1.42;
    float edge = smoothstep(.05,.075,w.x);
    float stripe = q.y + curve;
    vec3 red = mix(vec3(.38,.009,.036), vec3(.96,.067,.028), smoothstep(.032,.096,q.y));
    vec3 cream = vec3(.97,.70,.38) * (.65 + .31 * smoothstep(.11,.19,q.y));
    vec3 paint = mix(red, cream, ink((.098 - stripe) * scale));
    paint += vec3(.019,.32,.54) * smoothstep(.052,.075,-q.x);
    paint += vec3(.42,.045,.12) * smoothstep(.052,.075,q.x);
    paint *= 1. - .59 * edge;
    paint = mix(paint, trim, ink((q.y - .023) * scale));
    paint = mix(paint, vec3(.025,.009,.024), ink((stripe - .044) * scale) * .49);
    paint = mix(paint, cream, ink((abs(stripe - .084) - .0015) * scale));
    paint += amber * ink((abs(stripe - .090) - .0007) * scale);

    vec2 frame = w - vec2(.032,.130);
    float pane = box(frame, vec2(.026,.024)) - .0038;
    paint = mix(paint, trim, ink((pane - .0025) * scale));
    vec3 glass = mix(vec3(.011,.032,.088), vec3(.061,.156,.20), w.y * 4. - .42);
    glass += amber * .97 * exp(-abs(w.y - .154) * 72.);
    glass *= .28 + .72 * smoothstep(.0006,.002,abs(fract(q.x * 36. + .22) - .5) / 36.);
    glass += vec3(.03,.25,.34) * exp(-abs(q.x + .013 + (q.y - .13) * .31) * 88.);
    glass += vec3(.29,.021,.11) * smoothstep(.018,.066,q.x);
    glass = mix(glass, trim, ink((line(frame, vec2(-.009,-.026), vec2(.016,.003)) - .0011) * scale));
    paint = mix(paint, glass, ink(pane * scale));

    vec2 board = q - vec2(0.,.172);
    paint = mix(paint, trim, ink((box(board, vec2(.038,.006)) - .003) * scale));
    float route = routeSign(board + vec2(.021,0.));
    float bars = max(box(board - vec2(.013,0.),vec2(.018,.003)),
      max(abs(fract(q.x * 310.) - .5) - .32, abs(fract(q.y * 600.) - .5) - .26) * .002);
    paint += amber * (ink(min(route, bars) * scale) + .25 * exp(-abs(route) * 410.));
    paint = mix(paint, trim, ink((abs(stripe - .187) - .0015) * scale));
    paint = mix(paint, trim, ink((box(q - vec2(0.,.032),vec2(.068,.004)) - .002) * scale));
    paint += vec3(.23,.38,.51) * ink((abs(q.y - .036) - .0008) * scale);
    float badge = length(q - vec2(0.,.067));
    paint += amber * ink((abs(badge - .008) - .0012) * scale);
    paint += amber * ink((box(q - vec2(0.,.067), vec2(.014,.0009))) * scale);
    float bulb = length(w - vec2(.051,.063));
    paint = mix(paint, trim, ink((bulb - .011) * scale));
    paint += vec3(1.,.73,.32) * (1.7 * ink((bulb - .0075) * scale) + 1.3 * exp(-bulb * 135.));
    return paint;
  }

  vec4 drawTram(vec4 scene, vec2 p) {
    float z = front();
    float scale = lens / z;
    vec2 q = p / scale + vec2(track(), eye);
    vec2 contact = q - vec2(0.,.196);
    float arm = min(line(contact, vec2(.029,0.), vec2(-.013,.026)),
      line(contact, vec2(-.013,.026), vec2(.008,.052)));
    arm = min(arm, box(contact - vec2(.008,.052), vec2(.052,.0005)));
    scene = mix(scene, vec4(trim,z), ink((arm - .0018) * scale));
    float sideZ = (track() - .072) * lens / max(.0001,-p.x);
    vec2 side = vec2((sideZ - z) * 25., p.y * sideZ / lens + eye);
    if (p.x < 0. && side.x > 0. && side.x < 8. && side.y > 0. && side.y < .188) {
      float pane = box(vec2(fract(side.x) - .5, side.y - .13), vec2(.38,.025));
      vec3 wall = mix(vec3(.19,.015,.05), vec3(.43,.18,.13), step(.098, side.y));
      wall = mix(wall, amber * (.5 + .5 * s3Hash(vec2(floor(side.x),.7))), ink(pane * lens / sideZ));
      wall *= .22 + .78 * smoothstep(.018,.052,side.y);
      scene = vec4(wall, sideZ);
    }
    vec2 panel = vec2(q.x, q.y - .107);
    float shell = box(panel, vec2(.055,.067)) - .018;
    shell = min(shell, box(q - vec2(0.,.019),vec2(.056,.019)));
    float rim = box(panel - vec2(0.,.004), vec2(.057,.069)) - .017;
    float wire = line(vec2(abs(q.x),q.y),vec2(.07,.151),vec2(.083,.138)) - .0011;
    float detail = box(vec2(abs(q.x),q.y) - vec2(.083,.135),vec2(.003,.007));
    scene = mix(scene, vec4(trim,z), ink(min(min(rim,wire),detail) * scale));
    if (shell * scale < .002) scene = mix(scene, vec4(cabin(q, scale),z), ink(shell * scale));
    vec2 lamp = vec2(abs(q.x),q.y) - vec2(.051,.063);
    float glow = falloff(lamp * 39.) + .62 * falloff(lamp * vec2(10.,590.));
    scene.rgb += vec3(1.,.47,.14) * .51 * glow;
    return scene;
  }
`
