export const view = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.035;
    let at = (p+.5)*32.+vec2f(16., .0);
    let tile = clamp(vec2i(at),vec2i(0),vec2i(63,31));
    let rock = motion.data[1+tile.y*16+tile.x/4][tile.x%4];
    let seed = hash(vec2f(tile));
    let shine = exp(-length(p*vec2f(3.,4.)));
    var c = vec3f(.134,.049,.289)+vec3f(.218,.363,.872)*shine;
    let beam = .5+.5*cos(p.x*39.+p.y*17.+u.time*.51);
    c += vec3f(.081,.091,.314)*beam*(p.y+.5);
    if(rock>0.){
      let face = step(fract(at.x),fract(at.y));
      c = vec3f(.062,.039,.183)+vec3f(.087,.084,.162)*(seed+.347*face);
      if(rock==2.){c+=vec3f(.087,.019,.211)*(.39+face);}
    }
    if(rock==3.){
      let wave = cos(127.*p.y+sin(41.*p.x-u.time*2.474));
      let sparkle = sin(182.*p.y+wave*1.14+u.time*2.);
      c = vec3f(.017,.244,.513)+vec3f(.136,.533,.616)*(.54+.252*wave+.118*sparkle);
      c += vec3f(.316,.129,.732)*exp(-abs(p.x)*4.14);
      c += vec3f(.261,.461,.487)*pow(saturate(sparkle),9.);
    }
    let a = p*27.-vec2f(.21*sin(u.time),u.time*.683);
    let dust = hash(floor(a));
    c += vec3f(.646,.233,.724)*step(.912,dust)*exp(-length(fract(a)-dust)*9.);
    return finish(c+vec3f(.624,.069,.818)*exp(-length(p)*6.),pixel.xy);
  }
`
