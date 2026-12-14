/** Project an illuminated road and a succession of banked gates from view-space distances. */
export const circuit = /* glsl */ `
  float curvature(float meters) { return .245 * sin(.049 * meters - .6); }
  float bend(float z, float meters) {
    return curvature(meters) * z / (z + 23.);
  }

  float railDistance(float slope, float meters, float side) {
    float curve = side * curvature(meters);
    float a = slope * side - curve;
    float b = 23. * slope * side - 4.63;
    float discriminant = b * b + 4. * a * 4.63 * 23.;
    if (discriminant <= 0.) return 120.;
    return 2. * 4.63 * 23. / max(b + sqrt(discriminant),.01);
  }
  vec3 asphalt(float x, float along, float z, float speed) {
    float side = sign(x);
    x = abs(x);
    float tile = along * .38;
    float lane = fract(x * .73);
    float grid = min(abs(fract(tile) - .5) * 2., min(lane,1. - lane));
    float seams = smoothstep(.007,.022,grid);
    float noise = s3Noise(vec2(x * 17.,along * 1.3)) + .2 * s3Noise(vec2(137. * x,along * 3.));
    vec3 blue = vec3(.025,.56,1.), pink = vec3(.99,.039,.31);
    vec3 tint = side < 0. ? blue : pink;
    vec3 road = vec3(.031,.025,.088) + vec3(.06,.045,.105) * seams * noise;
    road += vec3(1.,.18,.12) * (step(0.,side) * .15 + .11) * exp(-x * .57) * noise;
    road += tint * (.39 + .38 * noise) * exp(-abs(x - 4.27) * 1.8);
    float white = 1. - smoothstep(.012,.042,abs(x - 1.72));
    road += vec3(.58,.17,.33) * white * step(.32,fract(tile * .61));
    float stripe = abs(x - 3.32);
    road += vec3(.97,.34,.142) * exp(-stripe * 6.) * .29;
    road += vec3(1.,.57,.24) * (1. - smoothstep(.04,.063,stripe));
    road += tint * (1. - smoothstep(.011,.034,abs(stripe - .2)));
    float plate = step(3.81,x) * step(x,4.42);
    road = mix(road, vec3(.089,.043,.16) + tint * step(.49,fract(tile * 2. + x * .43)),plate);
    float chevron = abs(fract(along * .29 + x * .23) - .5);
    road += vec3(.42,.13,.25) * smoothstep(11., 12., mod(along,16.)) * step(chevron,.093) * step(x,1.36);
    road += vec3(.56,.133,.165) * exp(-26. / z);
    road += vec3(.025,.7,1.) * (.17 + .43 * speed) * exp(-abs(x - .66) * 3.) * exp(-abs(z - 3.9) * 1.4) * noise;
    return road;
  }

  void gate(inout vec4 scene, vec2 point, float z, float lens, float height, float meters) {
    float scale = lens / max(z,.1);
    vec2 p = point / scale + vec2(-bend(z,meters) * z,height);
    p.x = abs(p.x);
    float r = length(p);
    float angle = atan(p.y, p.x);
    float edge = abs(r - 4.72);
    float d = max(edge - .239,.94 - p.y);
    float joint = step(.81,fract(angle * 9.55 + .11));
    vec3 rail = mix(vec3(.075,.023,.096),vec3(.246,.067,.136),joint);
    rail *= .6 + .4 * step(4.72,r);
    rail += vec3(1.,.243,.04) * exp(-abs(r - 4.93) * 42.);
    rail += vec3(.035,.9,1.) * step(.57,fract(12.73 * angle + .18)) * exp(-edge * 17.);
    vec3 neon = vec3(1.,.093,.244);
    rail += vec3(1.,.52,.32) * (1. - smoothstep(.035,.07, abs(r - 4.55)));
    rail += neon * exp(-abs(r - 4.55) * 7.);
    float arch = ink(d * scale);
    scene = mix(scene,vec4(rail, z),arch);
    scene.rgb += neon * .56 * exp(-abs(r - 4.55) * 4.5) * step(.93,p.y);
  }

  vec4 highway(vec2 p, float lens, float height, float meters) {
    vec4 scene = vec4(horizon(p, meters), 115.);
    float road = lens * height / max(-p.y,.001);
    if (road < 115.) {
      float x = p.x * road / lens - road * bend(road, meters);
      vec3 pavement = asphalt(x,road + meters,road,dial.w);
      vec3 district = vec3(.07,.025,.135) + vec3(.8,.09,.21) * exp(-abs(p.y) * 24.);
      float tracks = step(.94,fract(road * .34 + .2 * meters));
      float light = step(.57,s3Hash(floor(vec2(p.x * 81.,p.y * 213.))));
      district += vec3(1.,.22,.65) * (tracks * .15 + light * .22) * smoothstep(.0,.045,-p.y);
      district += vec3(.33,.04,.13) * exp(-abs(p.y + .009) * 170.);
      scene = vec4(mix(pavement,district,step(4.64,abs(x))),road);
    }
    float left = railDistance(p.x / lens, meters, -1.);
    float right = railDistance(p.x / lens, meters, 1.);
    float wall = min(left, right);
    vec2 panel = vec2(wall + meters, p.y * wall / lens + height);
    if (wall < 116. && panel.y >= -.001 && panel.y < 1.08) {
      vec3 strip = right < left ? vec3(1.,.06,.4) : vec3(.014,.75,1.);
      float u = fract(panel.x * .51);
      float slat = step(.62,fract(panel.x * .36 - .43 * abs(panel.y - .55)));
      vec3 steel = vec3(.054,.031,.12) * (1. - .56 * step(.97,u));
      steel += strip * (.14 + .63 * slat * step(abs(panel.y - .55),.28));
      steel += (strip + .46) * exp(-abs(panel.y - .982) * 14.);
      steel += vec3(1.,.19,.02) * exp(-abs(panel.y - .104) * 15.);
      scene = vec4(mix(steel,vec3(.68,.18,.294),smoothstep(19.,94.,wall)), wall);
    }
    for (int i = 4; i >= 0; i--) gate(scene, p, 12. * float(i + 1) - mod(meters,12.), lens, height, meters);
    return scene;
  }
`
