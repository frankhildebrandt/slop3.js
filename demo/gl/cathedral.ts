/** Recessed lancets, fluted piers and the tiled floor share one perspective depth channel. */
export const cathedral = /* glsl */ `
  const vec3 gold = vec3(1.,.48,.124);
  const vec3 slate = vec3(.06,.114,.161);

  float trim(float d, float width) { return 1. - smoothstep(0.,width,abs(d)); }

  vec4 masonry(vec2 p) {
    vec2 rose = (p - windowCenter) / windowRadius;
    float rim = length(rose);
    if (rim < 1.) return stainedGlass(rose);
    vec2 brick = p * vec2(13.,25.);
    brick.x += .5 * mod(floor(brick.y),2.);
    float tile = s3Hash(floor(brick));
    vec2 grout = min(fract(brick), 1. - fract(brick));
    float joint = smoothstep(0., .083, min(grout.x,grout.y));
    float depth = 7.9 + .064 * (1. - joint) + .056 * tile;
    float relief = s3Noise(p * 87.);
    vec3 stone = slate * (.49 + .34 * tile + .58 * relief) * (.4 + .6 * joint);
    stone += gold * .37 * exp(-(rim - 1.) * 7.);
    float frame = trim(rim - 1.034,.022) + trim(rim - 1.113,.025);
    stone += gold * frame * (.67 + .33 * relief);
    float filigree = length(petal(rose,48.) - vec2(1.074,0.));
    stone += gold * trim(filigree - .04,.017) * .51;
    depth -= .18 * frame;
    float x = abs(p.x);
    float u = mod(x + .041,.082) - .041;
    float head = max(0.,p.y + .048 - .45 * smoothstep(.237,.595,x));
    float pane = length(vec2(abs(u) + .018,head * .53)) - .048;
    float height = min(.108 + .18 * x,.24);
    if (rim > 1.17 && p.y > -height) {
      float recess = trim(pane - .006,.008);
      float glass = ink(pane) * step(.002,abs(u));
      float lattice = mod(p.y + abs(u), .036);
      vec3 hue = mix(vec3(1.,.34,.04),vec3(.025,.74,1.),step(.5,fract(x * 6.1 + .25)));
      stone += glass * hue * (.24 + .45 * relief) * step(.004,lattice);
      stone += gold * .57 * recess;
      depth += .137 * glass - .143 * recess;
    }
    return vec4(stone,depth);
  }

  void arcade(inout vec4 scene, vec2 p, float x, float radius, float z) {
    p.x = abs(p.x);
    float base = -floorHeight * focal / z;
    float shoulder = .078 + (7. - z) * .046;
    float arch = length(vec2(p.x,max(0.,p.y - shoulder))) - x;
    float u = arch / radius;
    float level = (p.y - base) / radius;
    float crown = (p.y - shoulder) / radius;
    float foot = max(0.,1. - abs(level - .8) * .66);
    float cap = max(0.,1. - abs(crown) * 1.28);
    float width = 1. + max(foot,cap) * .62;
    float silhouette = max((abs(u) - width) * radius,base - p.y);
    float flank = sqrt(max(.0,1. - u * u));
    float flute = pow(.5 + .5 * cos(25. * u),3.);
    float stone = .48 + .24 * s3Noise(p * 80.) + .16 * s3Noise(p * 397.);
    vec3 marble = slate * stone * (.45 + flank - .52 * flute);
    marble += gold * (.5 * trim(u + .68,.21) + .22 * flute) * (.38 - .29 * u);
    float seam = min(abs(fract(level * .28) - .5), .5);
    marble *= .58 + .42 * smoothstep(0.,.029,seam);
    float leaf = step(.24, max(foot,cap));
    float band = max(trim(abs(crown) - .42,.132), trim(abs(level - .88) - .53,.138));
    marble += gold * (band * .93 + leaf * (.07 + .42 * flute)) * (1. - .31 * u);
    marble += gold * .72 * trim(abs(u) - .958, .068);
    float depth = z - .33 * flank + .088 * flute - .128 * leaf - .09 * band;
    scene = mix(scene,vec4(marble,depth),ink(silhouette));
    vec2 lamp = (p - vec2(x - radius * 1.31,base * .45)) / radius;
    float fire = falloff(lamp * vec2(6.8,2.8));
    scene.rgb += gold * (.36 * falloff(lamp * .79) + 2.12 * fire);
    scene.rgb += vec3(1.,.82,.49) * falloff(lamp * vec2(11.,5.));
  }

  vec4 marbleFloor(vec2 p) {
    float z = -floorHeight * focal / p.y;
    vec2 floorUv = vec2(p.x * z / focal, z);
    float grain = s3Noise(floorUv * vec2(14.,57.));
    float veins = s3Noise(floorUv * 4. + .22 * grain);
    vec2 joint = abs(fract(floorUv * .72 + vec2(.5,0.)) - .5);
    float seam = .5 - max(joint.x,joint.y);
    float inlay = trim(seam - .018,.013);
    vec3 tile = mix(vec3(.024,.037,.074),slate,grain * veins);
    tile += gold * .39 * inlay;
    vec2 reflectAt = vec2(p.x,-p.y - 2. * floorHeight * focal / 8.) + .011 * (grain - .5);
    vec2 rose = (reflectAt - windowCenter) / windowRadius;
    if (length(rose) < 1.) tile += stainedGlass(rose).rgb * (.084 + .29 * grain);
    float shaft = exp(-abs(p.x + .32 * (p.y + .13)) * 12.);
    tile += gold * (.28 * shaft + .16 * trim(abs(p.x) - .52,.13)) * (.19 + grain);
    tile *= .28 + .72 * smoothstep(0.,.016,seam);
    return vec4(tile,z + .074 * (1. - smoothstep(.0,.019,seam)) - .018 * inlay);
  }
`
