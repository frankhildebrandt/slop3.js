/** A height chart. R stores the water column and GBA the illuminated seabed or dry land. */
export const atoll = /* glsl */ `
  float island(vec2 p, vec2 center, vec2 radii, float angle) {
    vec2 q = turn(angle) * (p - center);
    return (length(q / radii) - 1.) * min(radii.x,radii.y);
  }

  float coast(vec2 p) {
    float reef = island(p,vec2(-.48,.36),vec2(.367,.226),.6);
    reef = min(reef,island(p,vec2(-.33,.293),vec2(.246,.121),.78));
    reef = min(reef,island(p,vec2(.577,-.351),vec2(.36,.19),.48));
    reef = min(reef,island(p,vec2(.124,-.399),vec2(.124,.081),.61));
    reef = min(reef,island(p,vec2(.64,.338),vec2(.173,.104),-.36));
    reef = min(reef,island(p,vec2(-.74,-.24),vec2(.141,.102),.64));
    return reef + (s3CloudShape(p * 10.1, 1.) - .5) * .133 + (s3Noise(p * 127.) - .5) * .009;
  }

  float fronds(vec2 p) {
    float radius = length(p);
    float theta = atan(p.y,p.x) * 1.27324 + .79 * radius;
    float w = abs(fract(theta) - .5);
    float width = 1. - smoothstep(.114,.35,w + radius * .086);
    float ribs = .63 + .37 * sin(radius * 57. - w * 4.);
    float tip = .68 + .28 * sin(floor(theta) * 8.62 + 1.8);
    return width * (1. - smoothstep(tip - .18,tip,radius)) * ribs;
  }

  vec3 palms(vec3 color, vec2 p, float depth) {
    vec2 grove = p * 14.5;
    vec2 cell = floor(grove);
    float id = s3Hash(cell);
    vec2 local = fract(grove) - .5;
    vec2 q = local + (vec2(id,fract(id * 13.73)) - .5) * .22;
    float warm = s3Hash(cell - 4.7);
    vec2 offset = vec2(-.133,-.157) * (.94 + id * .24);
    float width = .235 + id * .143;
    vec2 crown = turn(warm * 2.) * q / width;
    float leaves = fronds(crown);
    float shadow = fronds(turn(warm * 2.) * (q - offset) / width);
    shadow = max(shadow,.89 * (1. - smoothstep(.022,.05,line(q,offset,offset * .28))));
    float visible = (1. - smoothstep(-.067,-.033,depth)) * smoothstep(.07,.32,warm);
    color *= 1. - shadow * visible * .71;
    vec3 leaf = mix(vec3(.011,.093,.032),vec3(.46,.79,.065),.5 + .45 * cos(crown.y * 3. + crown.x));
    leaf *= .29 + .78 * leaves;
    return mix(color,leaf,visible * smoothstep(.06,.39,leaves));
  }

  vec4 chart(vec2 p) {
    float shore = coast(p) + (dial.x - .5) * .109;
    float speckle = s3Noise(p * 378.);
    float brush = s3CloudShape(p * 32.,.0);
    float rocks = smoothstep(.48,.72,brush + shore * .36);
    vec3 sand = mix(vec3(.8,.47,.216),vec3(1.,.94,.68),.61 + .34 * speckle);
    sand *= .94 + .06 * sin(shore * 153. + brush * 5.);
    sand *= 1. - .28 * exp(-abs(shore + .004) * 112.);
    vec3 floorColor = mix(sand,vec3(.013,.137,.128),rocks * smoothstep(.016,.085,shore));
    if (shore < 0.) {
      float jungle = 1. - smoothstep(-.087,-.048,shore + (brush - .5) * .081);
      vec3 trees = mix(vec3(.005,.054,.018),vec3(.26,.57,.037),smoothstep(.34,.72,brush));
      trees *= .38 + .83 * speckle;
      floorColor = palms(mix(sand,trees,jungle),p,shore);
    }
    float column = max(0.,shore * (1.45 + .54 * brush) + .077 * rocks * smoothstep(.021,.15,shore));
    return vec4(column, floorColor);
  }
`
