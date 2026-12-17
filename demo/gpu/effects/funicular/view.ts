export const view = /* wgsl */ `
  fn pine(x: f32, y: f32, k: f32) -> f32 {
    let a = fract(x)-.5;
    let height = (1.2+hash(vec2f(floor(x),k)))*.073;
    let t = y/height;
    let r = .5*(1.-t)+.137*fract(t*4.);
    return (1.-smoothstep(r-.051,r+.041,abs(a)))*(1.-step(1.,t));
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.023;
    let glow = length(p-vec2f(.32,.213));
    var c = mix(vec3f(1.11,.596,.449),vec3f(.293,.462,.719),smoothstep(.0,.49,p.y));
    c += vec3f(.864,.684,.28)*(exp(-glow*9.)+.8-smoothstep(.063,.066,glow)*.8);
    let wagon = motion.data[0].x;
    let frost = motion.data[1].x;
    for (var k = 0; k < 4; k++){
      let f = f32(k);
      let s = p.x+(wagon+.35*sin(.25*u.time))*.027*(f+1.);
      let tx = clamp(s*24.+32.,0.,62.);
      let i = i32(tx)+2;
      let a = motion.data[i][k]; let b = motion.data[i+1][k];
      let h = mix(a,b,fract(tx))-.053-f*.145;
      let y = h-p.y;
      let facet = step(a,b);
      let snow = smoothstep(.081,.096,a-y*1.41-.19*(1.-frost));
      let stone = vec3f(.148,.249,.452)*(1.12-f*.23)+vec3f(.342,.19,.162)*facet*(1.-.33*f);
      let ice = vec3f(.663,.725,.884)+vec3f(.384,.27,.15)*facet;
      if(k<2) { c = mix(c,mix(stone,ice,snow)+.41*y,smoothstep(-.002,.002,y)); }
      else {
        let trees = pine(s*(42.-7.*f),-y*.88,f);
        let mist = vec3f(.33,.51,.647)*smoothstep(.0,.25,y);
        let forest = vec3f(.048,.116,.184)+mist+.044*(3.-f);
        c = mix(c,forest,max(trees,step(.0,y)));
      }
    }
    let town = (p-vec2f(-.51,-.153))*vec2f(11.,16.);
    let roof = max(abs(town.y-.14)-.51+abs(town.x)*.42,abs(town.x)-1.);
    if(roof<0. || max(abs(town.y+.38),abs(town.x)*.79)<.69){
      let lit = abs(fract(town.x*2.)-.5)<.29 && abs(town.y+.393)<.24;
      c = select(vec3f(.115,.131,.217),vec3f(1.21,.755,.384),lit);
    }
    for(var k=0;k<2;k++){
      let p2 = p*(39.+31.*f32(k))+u.time*vec2f(1.71,2.77);
      let seed = hash(floor(p2));
      let flake = 1.-smoothstep(.023,.113,length(fract(p2)-vec2f(seed,.5)));
      c += step(.863,seed)*.514*flake;
    }
    return finish(c,pixel.xy);
  }
`
