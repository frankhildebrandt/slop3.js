export const view = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.021;
    let m = motion.data[12];
    var c = mix(vec3f(.293,.149,.456),vec3f(.022,.028,.138),saturate(p.y+.53));
    let stars = (p+vec2f(.005*u.time,.0))*92.;
    let spark = hash(floor(stars));
    c += smoothstep(.964,.986,spark)*exp(-17.*length(fract(stars)-.5));
    let b = p-vec2f(-.379,.202);
    let q = vec2f(b.x-.36*b.y,b.y+.36*b.x);
    let r = length(q);
    let a = length(q*vec2f(1.,4.7));
    let ring = smoothstep(.166,.171,a)*(1.-smoothstep(.225,.227,a));
    c += vec3f(.436,.174,.598)*exp(-r*4.74);
    if(r<.127){
      let h = sqrt(max(.0,.127*.127-r*r));
      let band = cos(114.*q.y+sin(q.x*51.)*.4+h*.818);
      c = vec3f(1.,.51,.203)*(.531+6.2*h+q.y*2.+.134*band-q.x*3.);
    }
    if(r>.127 || q.y<0.) { c += ring*vec3f(1.,.657,.337)*(.692+.19*cos(684.*a)); }
    let y = p.y+.277-.021*sin(p.x*23.)-.091*abs(p.x);
    if(y<0.) {
      c = mix(vec3f(.374,.322,.598),vec3f(.701,.646,.865),saturate(.88+y*3.1));
      let tiles = p*vec2f(6.,17.);
      let d = length(fract(tiles)-vec2f(.512,.49));
      c -= .21*(1.-smoothstep(.14,.213,d))*hash(floor(tiles));
      c += .073*hash(floor(pixel.xy));
      for(var i=0;i<10;i++){
        if(f32(i)>=m.x){break;}
        let x = -.1-.069*f32(i)-.064*fract(u.time*.767);
        let h = length((p-vec2f(x,-.379+.018*cos(3.14*f32(i))))*vec2f(1.,2.52));
        c *= .442+.558*smoothstep(.02,.036,h);
      }
      c *= 1.-.53*exp(-length((p-vec2f(-.097,-.365))*vec2f(5.58,31.)));
    }
    return finish(c,pixel.xy);
  }
`
