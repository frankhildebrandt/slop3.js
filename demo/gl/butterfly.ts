/** A forewing and a scalloped hindwing hinge independently on each side of the thorax. */
export const butterfly = /* glsl */ `
  void wing(inout vec4 scene, vec2 p, bool upper, float tilt, float side) {
    float span = upper ? .56 : .413;
    vec2 q = turn(upper ? -.38 : .66) * p;
    float t = clamp(q.x / span, .0001, .9999);
    float arch = sqrt(t * (1. - t));
    float bend = upper ? .087 * t * t - .035 * t : -.018 * t;
    float width = (upper ? .215 + .151 * t : .305 + .087 * t) * arch;
    float radius = length(p);
    float angle = atan(q.y - bend, max(.0001, q.x));
    float pattern = angle * (upper ? 8.4 : 7.5) + radius * radius * 2.6 + .1 * side;
    float arc = fract(pattern) - .5;
    float scallop = .5 + .5 * cos(6.283 * arc);
    float d = length(vec2((t - .5) * 2., (q.y - bend) * arch * 2. / width)) - 1.;
    d = max(d * .16, max(-q.x, q.x - span));
    d += (upper ? .003 : .007) * smoothstep(.23, .38, radius) * scallop;
    if (d > .003) return;

    float shine = .5 + .5 * cos(9. * angle + tilt * 3. + 4. * radius + side * .44);
    float scales = s3Hash(floor(q * vec2(840., 1300.)));
    float band = sin(540. * radius + 2.5 * sin(pattern * 2.8));
    float thread = abs(arc) * radius;
    float branch = abs(abs(arc) - .29) * radius;
    float vein = exp(-thread * 95.) + .34 * smoothstep(.17, .35, radius) * exp(-branch * 190.);
    float ring = abs(length((q - vec2(.117,.016)) * vec2(.54, 1.)) - .058);
    vein += .75 * exp(-ring * 460.);
    vec3 iridescence = mix(vec3(.009,.044,.39), vec3(.011,.37,1.), smoothstep(.02, .38, radius));
    iridescence = mix(iridescence, vec3(.03,.97,1.), .08 + .71 * shine);
    iridescence += vec3(.17,.08,.55) * smoothstep(.55, .95, t);
    iridescence *= (.73 + .42 * scales + .086 * band + .056 * cos(298. * angle)) * (1. - min(.85, vein));
    iridescence *= .145 + .855 * smoothstep(.03,.19,radius);
    vec3 black = vec3(.009,.012,.036) + vec3(.036,.035,.073) * (scales + .22 * band);
    float border = -d - .014 - (upper ? .034 : .018) * smoothstep(.08,.39,radius);
    border += .012 * scallop + .006 * scales + .004 * sin(pattern * 31.);
    vec3 color = mix(black, iridescence, smoothstep(-.003, .007, border));
    color += vec3(.09,.61,.94) * exp(-abs(border - .004) * 202.) * (.17 + .75 * shine);
    float pearl = length(vec2((arc + .29) * radius * .15, d + .015));
    vec3 spot = upper ? vec3(1.,.96,.72) : vec3(1.,.4,.085);
    color = mix(color, spot, ink(pearl - (upper ? .0068 : .005)) * smoothstep(.18,.32,radius));
    if (upper) {
      float fleck = length(vec2((arc - .1) * radius * .118, d + .033));
      color = mix(color, vec3(.68,.97,1.), ink(fleck - .009) * smoothstep(.39,.485,radius));
    }
    color += vec3(.76,.92,.82) * exp(-abs(d + .002) * 830.) * (.2 + .8 * scales);
    scene = mix(scene, vec4(color, 2.15 - p.x * sin(tilt)), ink(d));
  }

  void morpho(inout vec4 scene, vec2 p, float flap) {
    float side = sign(p.x);
    p.x = abs(p.x);
    float tilt = .18 + flap * .73 + side * (.135 - .08 * look.x);
    vec2 q = vec2(p.x / cos(tilt), p.y + .04 * side * p.x);
    wing(scene, q + vec2(0.,.022), false, tilt, side);
    wing(scene, q - vec2(0.,.013), true, tilt, side);
    float h = clamp((p.y - .076) / .135, 0., 1.);
    vec2 tip = vec2(.099,.211);
    float stem = length(p - vec2(.009 + .09 * pow(h, 1.72), .076 + h * .135));
    float antenna = min(stem - .0023, length((p - tip) * vec2(1.,.72)) - .0045);
    float abdomen = length((p + vec2(0.,.065)) * vec2(1.,.178)) - .016;
    float thorax = length((p - vec2(0.,.017)) * vec2(1.,.55)) - .024;
    float eye = length(p - vec2(.011,.076)) - .0108;
    float hair = s3Hash(floor(p * 1150.));
    float d = min(antenna, min(eye - .003, min(abdomen, thorax) - .004 * hair));
    vec3 shell = vec3(.009,.012,.025) + vec3(.12,.23,.29) * hair * smoothstep(.017, .042, .05 - p.x);
    shell *= .76 + .24 * cos(440. * p.y);
    shell += vec3(.31,.7,.83) * exp(-abs(thorax + .002) * 420.) * hair;
    shell += vec3(.87,.95,1.) * falloff((p - vec2(.015,.08)) * 330.);
    if (antenna < .002) shell = vec3(.012,.009,.021) + vec3(.98,.77,.29) * smoothstep(.94,1.,h);
    scene = mix(scene, vec4(shell, 2.12), ink(d));
  }
`
