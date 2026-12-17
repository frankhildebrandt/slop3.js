export const view = /* wgsl */ `
  fn ridge(x: f32, seed: f32) -> f32 {
    let k = floor(x);
    let a = hash(vec2f(k,seed));
    return mix(a,hash(vec2f(k+1.,seed)),fract(x));
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.029;
    let sun = vec2f(-min(.417,.22*u.size.x/u.size.y),.236);
    let d = length(p-sun);
    var c = mix(vec3f(1.16,.52,.33),vec3f(.06,.206,.504),smoothstep(.012,.51,p.y));
    c += vec3f(.98,.617,.27)*(.9*exp(-d*5.)+1.-smoothstep(.079,.081,d));
    for (var i = 0; i < 9; i++) {
      let a = motion.data[i+1];
      let x = fract((p.x-a.x+.045*u.time)*.5)*2.-1.;
      let h = p.y-.09-a.y-a.w*.21;
      let cloud = length(vec2f(x,h*6.)) + .07*sin(x*35.+f32(i));
      c = mix(c,vec3f(1.12,.808,.623),.5*(1.-smoothstep(.08,.33,cloud))*a.z);
    }
    for (var k = 0; k < 4; k++) {
      let f = f32(k);
      let s = p.x + (.027*u.time+.079*u.travel)*(1.+f*.41) - .07*u.look.x;
      let a = ridge(s*4.7,1.+f*12.);
      let b = ridge(s*24.,31.+f);
      let h = .078-.122*f + (a-.5)*.298 + .061*b + .026*ridge(s*89.,71.+f);
      let y = h-p.y;
      let fill = mix(vec3f(.42,.279,.539),vec3f(.07,.103,.288),f*.313);
      let snow = smoothstep(.71,.95,a+.24*b-y*8.-.09*f);
      let facet = smoothstep(.48,.52,fract(s*4.7+y*2.9+b*.13));
      let stone = fill+vec3f(.46,.22,.11)*facet*(1.-.18*f)+.034*b;
      let high = mix(stone,vec3f(.821,.755,.884)+facet*vec3f(.35,.22,.068),snow);
      c = mix(c,high+.236*smoothstep(.04,.24,y),smoothstep(-.002,.002,y));
    }
    return finish(c,pixel.xy);
  }
`
