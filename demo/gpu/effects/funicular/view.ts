import { alps } from '../alps.js'
import { snow } from './snow.js'

export const view = alps + snow + /* wgsl */ `
  fn fir(p: vec2f, layer: f32, frost: f32) -> vec4f {
    let seed = hash(vec2f(floor(p.x),layer));
    let x = fract(p.x)-.5 + .32*(seed-.5);
    let z = p.y/(.05+.173*seed);
    let noise = hash(vec2f(floor(p.x*33.),floor(z*119.)));
    let boughs = fract(z*(6.12+3.46*seed)+.96*abs(x)+seed+.23*noise);
    let branch = (.49+.217*boughs)*(1.-z)+.092*(noise-.5)-abs(x);
    let coverage = smoothstep(-.037,.018,branch)*(1.-step(1.,z));
    let dust = smoothstep(.49,.914,boughs+.19*noise)*saturate(z+.47*x)*frost;
    let needles = vec3f(.019,.076,.134)+vec3f(.13,.199,.241)*seed*.47;
    let color = needles+dust*vec3f(.504,.59,.731);
    return vec4f(color,coverage);
  }

  fn chalet(p: vec2f, base: vec3f) -> vec3f {
    let uv = p*vec2f(11.,16.);
    let roof = max(abs(uv.y-.516+abs(uv.x)*.488)-.079,abs(uv.x)-1.);
    let wall = max(abs(uv.x)-.86,max(uv.y-.51+abs(uv.x)*.493,-.641-uv.y));
    let glow = exp(-1.281*length(uv*vec2f(.71,1.)));
    var c = base+vec3f(1.,.352,.083)*.594*glow;
    if(wall<0.) {
      let x = fract(uv.x*2.)-.5;
      let lit = abs(x)<.31 && abs(uv.y+.278)<.224;
      c = vec3f(.156,.111,.169)+.041*fract(uv.y*8.);
      if(lit) { c = vec3f(1.37,.831,.361)*(.64+.36*step(.038,abs(x))); }
    }
    if(roof<0.) { c = mix(vec3f(.135,.129,.232),vec3f(.77,.824,.963),smoothstep(.47,.58,uv.y+abs(uv.x)*.488)); }
    return c;
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.023;
    let wagon = motion.data[0].x;
    let frost = motion.data[1].x;
    let sun = vec2f(min(.409,.22*u.size.x/u.size.y),.236);
    let glow = exp(-4.69*length(p-sun));
    var c = dawn(p,sun,.18)*vec3f(.851,1.,1.263);
    for (var k = 0; k < 4; k++){
      let f = f32(k);
      let s = p.x+wagon*(.017+.017*f);
      let tx = clamp(s*24.+32.,0.,62.);
      let i = i32(tx)+2;
      let a = motion.data[i][k];
      let b = motion.data[i+1][k];
      let ridge = mix(a,b,fract(tx));
      let broken = skyNoise(vec2f(s*139.,f))-.5;
      let h = ridge-.051-.14*f+.031*broken;
      let y = h-p.y;
      if(k<2) {
        if(y>-.003) {
          let stone = crags(vec2f(-s,p.y),y,clamp((a-b)*19.,-1.,1.),ridge-.236+.177*frost,.4+.28*f,glow);
          c = mix(c,stone*vec3f(.897,1.013,1.189),smoothstep(-.002,.002,y));
        }
      } else {
        let hill = mix(vec3f(.107,.174,.306),vec3f(.019,.068,.134),f-2.);
        let at = p.y-(ridge*.42-.142*f+.012*broken+.044*sin(s*7.+f));
        let trees = fir(vec2f(s*(64.-15.*f),at),f,frost);
        let grove = fir(vec2f(s*(35.-4.*f)+.61,at-.029),f+4.,frost);
        let mist = vec3f(.201,.303,.438)*exp(-16.*abs(at+.061))*(3.66-f);
        c = mix(c,hill,1.-smoothstep(-.016,.005,at));
        c = mix(c,grove.rgb+.17*(3.6-f),grove.a*smoothstep(-.02,.024,at));
        c = mix(c,trees.rgb+.137*(3.-f),trees.a*smoothstep(-.02,.024,at));
        if(k==2) {
          let village = vec2f(s+.43,p.y+.151);
          let lane = village.y+.023+.097*village.x*village.x+.014*broken;
          let bank = mix(vec3f(.1,.132,.269),vec3f(.618,.656,.847),smoothstep(-.044,0.,lane));
          c = mix(c,bank,(1.-smoothstep(.0,.006,lane))*(1.-smoothstep(.21,.348,abs(village.x))));
          c = chalet(village,c);
          c = chalet((village+vec2f(.145,.013))*1.56,c);
          c = chalet((village-vec2f(.194,-.022))*1.47,c);
        }
        c += mist;
      }
    }
    c += glow*vec3f(.52,.187,.041);
    c += .491*flakes(pixel.xy,37.,.457)+.583*flakes(pixel.xy,13.,1.67);
    return pigment(c);
  }
`
