/** Layer towers in front of a striped sun, with independent floors, aerials and chase lights. */
export const skyline = /* glsl */ `
  vec3 horizon(vec2 p, float speed) {
    float high = smoothstep(-.04,.43,p.y);
    vec3 color = mix(vec3(1.,.24,.064),vec3(.105,.027,.31), pow(high,.64));
    float cirrus = s3CloudShape(p * vec2(2.7,28.) + vec2(.022 * time,0.), 0.);
    color += vec3(.43,.098,.113) * smoothstep(.43,.72,cirrus) * (1. - high);
    vec2 sun = p - vec2(.113,.09);
    float height = sun.y / .163;
    float stripes = fract(8. * height + .5);
    float cut = smoothstep(.25, .31, stripes + .34 * height) + smoothstep(.57, .64, height);
    vec3 disk = mix(vec3(1.,.38,.15),vec3(1.,.99,.57),smoothstep(-.93,.55,height));
    color += vec3(.74,.058,.068) * falloff(sun * 3.5);
    color = mix(color, disk, ink(length(sun) - .163) * min(cut,1.));
    vec2 grid = p * 132.;
    float star = s3Hash(floor(grid));
    color += vec3(.49,.51,.9) * step(.969, star) * high * falloff((fract(grid) - .5) * 7.);
    float peak = .016 + .053 * s3Noise(vec2(p.x * 19., 9.)) + .012 * s3Noise(vec2(p.x * 80.,9.));
    color = mix(color,vec3(.46,.094,.245),ink(p.y - peak));
    for (int i = 0; i < 3; i++) {
      float k = float(i);
      float scale = 29. - 9. * k;
      float u = (p.x + .008 * k * sin(speed * .042)) * scale + k * 73.3;
      float id = floor(u);
      float x = fract(u) - .5;
      float seed = s3Hash(vec2(id, k));
      float width = .224 + .272 * seed;
      float edge = abs(x) - width;
      float rise = .028 + smoothstep(.08,.51,abs(p.x - .048)) * (.165 + .43 * seed);
      float top = (.44 + .26 * k) * rise + .034 * seed;
      float roof = p.y - top + step(.83 * width, abs(x)) * .015;
      float mask = ink(max(edge / scale, roof));
      vec3 teal = vec3(.074,.72,.97), pink = vec3(1.,.055,.37);
      vec3 signLight = mix(pink, teal, step(.57,seed));
      vec3 facade = mix(vec3(.35,.077,.25),vec3(.012,.009,.083),.32 + k * .34);
      facade *= .54 + .46 * step(.04,x);
      float row = p.y * scale * 9.;
      float lamp = s3Hash(vec2(floor(u * 10.),floor(row)));
      float lit = step(.54, lamp) * step(.37,fract(row)) * step(.38,fract(10. * u));
      facade += lit * (.12 + .38 * seed) * mix(signLight,vec3(1.,.48,.13), lamp * lamp);
      float bar = abs(x - width * sign(.045 - p.x));
      facade += signLight * (exp(-bar * 29.) + .22 * step(.92,fract(row * .17)));
      float panel = step(.63,seed) * step(abs(x + .125), .07) * step(-.053,roof);
      facade = mix(facade,signLight * (.35 + .65 * step(.26,fract(row))),panel);
      float pole = max(abs(x) * .02 - .00085, max(roof - .038 * seed,-roof));
      color = mix(color,facade * .5,ink(pole));
      color = mix(color,facade,mask);
      color += vec3(1.,.21,.096) * falloff(vec2(x * 19., (roof - .038 * seed) * 455.));
    }
    color += vec3(.92,.16,.145) * falloff((p - vec2(.03,.007)) * vec2(5.,26.));
    return color;
  }
`
