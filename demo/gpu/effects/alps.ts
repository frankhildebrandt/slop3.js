import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'

/** Broken snowfields on a windward face, with cooler scree in the gullies below. */
export const alps = skyNoiseWgsl + /* wgsl */ `
  fn crags(p: vec2f, drop: f32, slope: f32, line: f32, layer: f32, warmth: f32) -> vec3f {
    let at = vec2f(p.x-.49*p.y,p.y+.13*p.x);
    let spurs = skyCloud(at*vec2f(18.,7.),1.);
    let stone = skyCloud(at*vec2f(61.,21.)+vec2f(spurs,0.),0.);
    let chips = skyNoise(p*vec2f(346.,220.));
    let split = spurs+.43*(stone-.5)+.22*slope;
    let facing = smoothstep(.461,.56,split);
    let ledge = (stone-.5)*.51+.081*(chips-.5)-.176*abs(split-.49);
    let powder = smoothstep(-.007,.019,line-drop+ledge);
    let dark = mix(vec3f(.047,.098,.213),vec3f(.424,.246,.274),facing);
    let ice = mix(vec3f(.376,.501,.73),vec3f(1.18,.844,.652),facing);
    let albedo = mix(dark,ice,powder)*(.68+.54*stone+.106*chips);
    let valley = smoothstep(.03,.29,drop+.08*spurs);
    let haze = mix(vec3f(.427,.448,.673),vec3f(1.07,.558,.369),warmth);
    let distance = saturate(.06+.46*valley+.39*(1.-layer));
    return mix(albedo,haze,distance)*(1.-.48*layer);
  }

  fn dawn(p: vec2f, sun: vec2f, cover: f32) -> vec3f {
    let d = length(p-sun);
    let uv = vec2f(p.x*3.18-u.time*.023,p.y*11.4+.49*sin(p.x*4.2));
    let field = skyCloud(uv,2.);
    let streaks = skyCloud(uv*vec2f(1.9,3.8)+field,0.);
    let cloud = field+.22*streaks+cover*.27;
    let sky = mix(vec3f(1.26,.653,.41),vec3f(.083,.218,.476),smoothstep(.071,.519,p.y));
    let veil = mix(vec3f(.86,.417,.409),vec3f(.21,.158,.343),smoothstep(.17,.48,p.y));
    var c = mix(sky,veil,.77*smoothstep(.48,.83,cloud));
    c += vec3f(1.,.497,.297)*(.24*exp(-14.*abs(cloud-.657))+.12*streaks);
    c += vec3f(1.,.52,.184)*(1.36*exp(-6.48*d)+.18*exp(-17.*abs(p.y-sun.y)));
    let rim = 1.-smoothstep(.062,.064,d);
    return c+vec3f(.836,1.03,1.12)*(rim+.24*exp(-28.*d));
  }
`
