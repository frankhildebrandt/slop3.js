import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'

export const sunrise = skyNoiseWgsl + /* wgsl */ `
  struct Sky { banks: array<vec4f, 14> }
  @group(0) @binding(1) var<uniform> sky: Sky;

  fn puff(x: f32, r: f32) -> f32 {
    return sqrt(max(0.,r*r-x*x));
  }

  fn crest(x: f32) -> f32 {
    let high = max(puff(x+.14,.57),puff(x-.36,.463));
    return max(high,max(puff(x+.611,.377),puff(x-.696,.29)));
  }

  fn bank(x: f32) -> f32 {
    let n = floor(x);
    let v = fract(x);
    let r = .61+.29*hash(vec2f(n,31.635));
    let l = .61+.29*hash(vec2f(n+1.,31.635));
    let crest1 = max(puff(v,r),puff(v-1.,l));
    let crest2 = max(puff(v-.35,.47)+.17,puff(v-.72,.46)+.27);
    return max(crest1,crest2);
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.028;
    let storm = u.knobs.y;
    let sun = vec2f(-min(.477,.30*u.size.x/u.size.y),.16+.109*u.knobs.w);
    let ds = length(p-sun);
    let day = mix(vec3f(1.08,.58,.41),vec3f(.081,.40,.766),smoothstep(-.27,.47,p.y));
    let mist = skyCloud(p*vec2f(5.5,17.)+vec2f(u.time*.021,.0),1.);
    let curl = skyCloud(p*vec2f(28.,57.)+.3*mist+vec2f(u.time*.061,.0),1.);
    let wisps = skyCloud(p*vec2f(2.8,29.)+vec2f(.191*curl,.617*mist),1.);
    let trail = abs(p.y-.18-.27*p.x+.12*pow(abs(p.x+.2),2.)-.016*sin(u.time*.53));
    var col = mix(day,vec3f(.263,.227,.506)+.13*p.y,storm*.64);
    col = mix(col,vec3f(.98,.543,.383),.53*smoothstep(.494,.814,wisps));
    col += vec3f(1.,.48,.26)*.82*exp(-3.67*ds);
    col += vec3f(1.,.89,.48)*(.1+.36*u.knobs.w)*exp(-175.*trail);
    col += vec3f(.91,.76,.48)*(1.-smoothstep(.076,.079,ds));
    let v = p.x+u.time*.036;
    let ridge = -.269+.044*sin(11.*v)+.021*sin(27.*v+.71)+.009*sin(59.*v);
    col = mix(col,vec3f(.524,.405,.63),1.-smoothstep(ridge,ridge+.003,p.y));
    for (var i = 0; i < 14; i++) {
      let a = sky.banks[i];
      let q = (p-a.xy)/a.zw;
      if (abs(q.x)<1.15 && abs(q.y)<1.5) {
        let h = crest(q.x);
        let puff = .561*(curl-.59)+.743*(mist-.45);
        let d = max(abs(q.x)-.924,max(q.y-1.42*h,-q.y-.457*h))-.316*puff;
        let shade = smoothstep(-.18,.91,q.y+.22*q.x+.46*puff);
        let cloud = mix(vec3f(.506,.369,.619),vec3f(1.2,.919,.654),shade);
        let fringe = vec3f(.298,.123,.039)*exp(-9.24*abs(d));
        col = mix(col,cloud*(1.-storm*.36)+fringe,.773*(1.-smoothstep(-.311,.092,d)));
      }
    }
    for (var i = 0; i < 3; i++) {
      let f = f32(i);
      let x = p.x*(3.9+f*1.03)+f*8.+u.time*(.073+f*.042)+u.travel*.4;
      let n = skyCloud(vec2f(3.616*x,46.*p.y+3.1*mist),1.);
      let h = -.355-.077*f+.19*bank(x)+.037*cos(x*2.58)+.034*sin(1.37*x)+.081*(n-.5)+.03*(curl-.5);
      let d = p.y-h;
      let shaded = smoothstep(-.178,.013,d+.061*(n-.5)+.021*cos(11.*x));
      let fill = mix(vec3f(.313,.259,.527),vec3f(1.165,.744,.663),shaded);
      let lining = (.141+.163*curl)*exp(-89.*abs(d));
      col = mix(col,fill*(.793+.317*n+.081*mist)+lining,1.-smoothstep(-.016,.005,d));
    }
    for (var k = 0; k < 6; k++) {
      let f = f32(k);
      let p0 = p-vec2f(.31-.06*u.travel+.036*f,.127+.085*hash(vec2f(f,7.)));
      let wing = abs(p0.y-abs(p0.x)*(.53+.24*sin(u.time*3.+f))+p0.x*p0.x*54.);
      col = mix(col,vec3f(.16,.174,.394),.73*(1.-smoothstep(.0003,.002,wing))*(1.-smoothstep(.007,.014,abs(p0.x))));
    }
    return finish(col,pixel.xy);
  }
`
