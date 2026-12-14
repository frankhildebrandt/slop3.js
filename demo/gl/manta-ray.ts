/** Ventral view. A travelling bend along each fin changes its span and the angle of the leading edge. */
export const mantaRay = /* glsl */ `
  float rayEdge(float d, float span) {
    float aa = .84 / (size.y * span);
    return 1. - smoothstep(-aa, aa, d);
  }

  vec3 manta(vec3 water, vec2 pos, float span, float yaw, float beat, float mist) {
    vec2 p = turn(yaw) * pos / span;
    if (abs(p.x) > .55 || p.y > .32 || p.y < -.74) return water;
    float tail = clamp(-p.y - .12, 0., .58);
    float cord = abs(p.x - sin(beat * .7 - tail * 9.) * tail * .044) - mix(.006, .0006, tail / .58);
    vec3 navy = vec3(.001, .005, .027);
    vec3 color = mix(water, navy, rayEdge(max(cord, max(p.y + .08, -p.y - .692)), span));
    if (p.y < -.25) return mix(color, water, mist);

    float reach = abs(p.x) * 2.;
    float swing = (.22 + 1.09 * dial.w) * sin(beat - 1.7 * reach + p.x * .57);
    float slope = reach * reach * swing;
    float u = reach * (1. + .18 * slope * slope);
    float y = p.y - slope * .133;
    float wing = max(0., 1. - u);
    float leading = .18 - .24 * pow(u, 1.65) - .014 * smoothstep(.15, .28, u);
    float trailing = leading - wing * (.236 + .124 * exp(-u * 5.)) - .019 * exp(-120. * (u - .18) * (u - .18));
    float edge = max(max(y - leading, trailing - y), (u - 1.) * .5);
    float body = length((p - vec2(0., .009)) * vec2(2.06, 1.)) - .178;
    float mask = min(edge, body);
    vec2 head = vec2(abs(p.x), p.y);
    float lobe = line(head, vec2(.061,.133), vec2(.08,.226)) - (.018 - .048 * (p.y - .133));
    lobe = min(lobe, line(head, vec2(.08,.226), vec2(.063,.26)) - (.014 - .28 * (p.y - .226)));
    mask = min(mask, lobe);

    float belly = 1. - smoothstep(.075, .185, length(vec2(p.x * 1.35, (p.y - .027) * .97)));
    float leadingLight = exp(-max(0.,leading - y) * 68.) * (.5 + .5 * swing);
    float fold = pow(max(0., sin((leading - y) * 33.)), 2.) * wing;
    float wash = s3Noise(51. * p + beat * .21) * .33 + .67;
    vec3 skin = navy + vec3(.003, .026, .068) * (fold + leadingLight);
    skin += vec3(.025, .207, .25) * (belly * belly * wash);
    skin += vec3(.007, .093, .16) * exp(-abs(mask + .003) * 176.);
    vec2 dotUV = p * 76.;
    float seed = s3Hash(floor(dotUV));
    float spots = smoothstep(.66, .72, seed) * (1. - smoothstep(.04, .24, length(fract(dotUV) - .5)));
    skin += vec3(.04, .17, .24) * spots * smoothstep(.06, .12, abs(p.x)) * wing;
    float g = head.y - .25 * head.x + head.x * head.x * 4.;
    float slit = abs(fract(g * 53.) - .5) / 53.;
    float gills = max(max(abs(head.x - .053) - .03, abs(g - .04717) - .047), slit - .0027);
    skin = mix(skin, navy, .85 * rayEdge(gills, span));
    skin = mix(skin, navy, .77 * rayEdge(abs(head.y - .161 + 2.6 * head.x * head.x) - .004 + max(0., head.x - .057), span));
    skin += vec3(.1,.65,.75) * falloff((head - vec2(.092,.146)) * 245.);
    color = mix(color, skin, rayEdge(mask, span));
    return mix(color, water, mist);
  }
`
