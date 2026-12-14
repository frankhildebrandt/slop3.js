/** Shared leading pattern for the colored glass and the visibility samples in the light shafts. */
export const tracery = /* glsl */ `
  vec2 petal(vec2 p, float spokes) {
    float sector = 6.2831853 / spokes;
    float theta = mod(atan(p.y,p.x) + .5 * sector,sector) - .5 * sector;
    return length(p) * vec2(cos(theta),sin(theta));
  }

  float leading(vec2 p) {
    float r = length(p);
    vec2 leaf = petal(p,12.);
    float heart = abs(r - .19) - .021;
    float flare = length((leaf - vec2(.483,0.)) * vec2(.46, 1.)) - .112;
    float lobe = length(leaf - vec2(.811,0.)) - .115;
    float fillet = min(abs(r - .668) - .015, abs(r - .946) - .013);
    return min(min(heart,fillet),min(abs(flare) - .019,abs(lobe) - .018));
  }
`

export const roseWindow = /* glsl */ `
  vec4 stainedGlass(vec2 p) {
    float r = length(p);
    vec2 leaf = petal(p,12.);
    float cell = floor((atan(p.y,p.x) + .2618) * 1.90986);
    float s = s3Hash(vec2(cell, floor(r * 10.)));
    float linework = leading(p);
    float stripe = abs(leaf.y);
    float seed = s3Hash(floor(p * 41.));
    float medallion = length(leaf - vec2(.811,0.));
    float star = length(petal(p,24.) - vec2(.832,0.));
    vec3 blue = vec3(.035,.48,1.28);
    vec3 ruby = vec3(1.25,.027,.113);
    vec3 amber = vec3(1.23,.65,.072);
    vec3 glass = mix(vec3(.26,.038,.73),blue,s);
    if (r < .202) glass = mix(amber, vec3(1.,1.,.84),1. - smoothstep(.02,.16,r));
    if (r > .21 && r < .69) {
      glass = mix(blue,ruby,step(0.,sin(1.8 + cell * 3.14159)));
      if (stripe < .035 + .03 * sin(r * 14.)) glass = mix(amber,vec3(1.,.93,.62),s);
      if (stripe > .12) glass = vec3(.075,.76,.81);
    }
    if (r > .7) {
      glass = mix(vec3(.033,.31,.83),amber,step(star,.065));
      if (medallion < .112) glass = mix(ruby,amber,step(medallion,.06));
    }
    float lattice = min(abs(fract(r * 12.) - .5), min(.5, stripe * 13.));
    glass *= (.75 + .44 * seed) * (.39 + .61 * smoothstep(.0,.075,lattice));
    glass += vec3(.99,.73,.36) * falloff((p - vec2(.45,.24)) * 2.1);
    vec3 metal = vec3(.023,.041,.083) + vec3(.38,.18,.022) * exp(-abs(linework + .007) * 359.);
    float lead = 1. - smoothstep(-.004,.004,linework);
    return vec4(mix(glass,metal,lead),8. - .168 * lead);
  }
`
