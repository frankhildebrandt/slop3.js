export const view = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.021;
    let d = length(p-vec2f(-.382,.231));
    var c = mix(vec3f(.739,.157,.469),vec3f(.039,.032,.192),saturate(p.y*1.52+.291));
    c += vec3f(1.,.51,.223)*(.3*exp(-3.76*d)+1.-smoothstep(.102,.104,d));
    for (var i=0;i<4;i++){
      let f=f32(i);
      let s = (7.+1.9*f)*(p.x+.019*(1.+f)*motion.data[0].x-.093*f);
      let seed = hash(vec2f(floor(s),f));
      let y = p.y+.05+.146*f-.342*seed;
      let x = fract(s);
      let line = vec2f(x*5.,y*37.);
      let pane = abs(fract(line)-.5);
      let lit = step(max(pane.x,pane.y),.314)*step(.669,hash(floor(line)+floor(s)*63.42));
      let office = vec3f(.235,.131,.371)*(1.-f*.27)+.031*seed;
      let window = mix(vec3f(1.,.526,.15),vec3f(.372,.95,.926),step(.651,seed));
      let tower = office + lit*window*(.33+.13*f) + .051*step(.73,x);
      if((y<0. && x>.091) || (y<.063 && abs(x-.622)<.019)){ c = tower; }
    }
    return finish(c,pixel.xy);
  }
`
