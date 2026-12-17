export const view = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.018;
    let pond = p.y+.13;
    let sunlight = length(p-vec2f(-.37,.37));
    var c = mix(vec3f(.053,.42,.408),vec3f(.976,.953,.512),saturate(p.y+.37));
    c += vec3f(.47,.371,.12)*exp(-sunlight*4.);
    for(var i=0;i<3;i++){
      let f = f32(i);
      let s = p.x*(12.-f*2.)+.6*f;
      let a = hash(vec2f(floor(s),f));
      let foliage = .149-.148*f + a*.249 - .46*pow(abs(fract(s)-.5),2.);
      let tint = mix(vec3f(.383,.651,.151),vec3f(.048,.287,.207),f*.5);
      c = mix(c,tint+vec3f(.22,.15,.062)*a,smoothstep(.0,.017,foliage-p.y));
    }
    if(pond<0.){
      let u0 = pond+sin(73.*p.x+u.time)*.002+cos(p.x*46.+u.time*1.6)*.003;
      let ripples = .5+.5*cos(212.*u0-2.*u.time);
      c = mix(vec3f(.071,.271,.348),vec3f(.238,.81,.65),.9+pond*2.);
      c += .164*ripples*pow(saturate(cos(p.x*17.+u0*6.)),2.);
      for(var i=0;i<5;i++){
        let a = motion.data[2+i].xyz;
        let r = length(vec2f(p.x-a.x*.206,u0+.148+a.z*.092)*vec2f(1.,3.1));
        c *= .684+.316*smoothstep(.032,.16,r);
        c += .31*(1.-smoothstep(.0,.007,abs(r-.129-.018*sin(u.time+f32(i)))));
      }
    }
    let cell = p*16.+vec2f(u.time*.23,-u.time*.462);
    let seed = hash(floor(cell));
    let g = length(fract(cell)-vec2f(.5,seed));
    return finish(c+vec3f(1.,.959,.336)*step(.872,seed)*exp(-g*11.6),pixel.xy);
  }
`
