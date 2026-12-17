import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'

export const view = skyNoiseWgsl + /* wgsl */ `
  fn skyline(p: vec2f, f: f32, city: vec3f) -> vec3f {
    let near = f/4.;
    let rail = motion.data[0];
    let xx = p.x+(.009+.056*near)*(rail.x+rail.z+.819*rail.w)-.564*f;
    let grid = (16.-2.64*f)*xx;
    let block = floor(grid);
    let seed = hash(vec2f(block,f+2.32));
    let width = .77+.226*hash(vec2f(f,block));
    let x = fract(grid)-.5;
    let level = f*.099+.106*rail.y*near;
    let roof = .185-level+.26*(seed-.5)+.086*skyNoise(vec2f(xx*3.,f));
    let y = p.y-roof;
    let mast = max(abs(x-.095)-.014,y-.105);
    let spire = max(abs(x)-.242,y-.018);
    let ledge = max(abs(x)-.5*width,y);
    let edge = min(ledge,min(spire,select(1.,mast,seed>.615)));
    let silhouette = smoothstep(-.001-.004*(1.-near),.001,edge);
    let cells = vec2f(5.+2.*f,98.-10.*f)*vec2f(x,y);
    let pane = abs(fract(cells)-.5);
    let row = hash(vec2f(block,floor(cells.y)));
    let lit = smoothstep(.49,.57,hash(floor(cells)+vec2f(block*10.,7.))+.274*row);
    let lights = mix(vec3f(1.,.532,.196),vec3f(.364,.774,1.),step(.515,seed));
    let windows = 1.-smoothstep(.223,.374,max(pane.x,pane.y*1.31));
    let haze = saturate(.872-1.024*near+.217*y);
    let wall = mix(vec3f(.019,.032,.107),vec3f(.488,.202,.474),haze);
    var face = wall + vec3f(.114,.071,.18)*(.393*seed+step(.276,x)+.57*step(.44,row)*step(y,-.013));
    face += lights*(.339+.422*near)*lit*windows*step(y,-.012)*(.575+.51*row);
    face += vec3f(.176,.154,.375)*smoothstep(.181,.231,seed)*step(abs(x+.297),.014);
    face += vec3f(1.2,.195,.066)*exp(-191.*abs(y+.009))*step(.718,seed);
    let beacon = length(vec2f((x-.095)/(16.-2.64*f),y-.105));
    let flash = step(.615,seed)*(.74+.26*sin(u.time*3.+seed*9.));
    return mix(face,city,silhouette)+vec3f(1.,.033,.115)*flash*exp(-154.*beacon);
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.021;
    let sun = vec2f(-min(.427,.297*u.size.x/u.size.y),.279);
    let d = length(p-sun);
    let haze = skyCloud(p*vec2f(2.16,15.46)+vec2f(.019*u.time,0.),1.);
    let stars = hash(floor(p*387.));
    var c = mix(vec3f(1.123,.266,.263),vec3f(.048,.038,.203),smoothstep(-.125,.5,p.y-.148*(haze-.5)));
    c += vec3f(.229,.101,.267)*haze+.46*smoothstep(.996,1.,stars);
    c += vec3f(1.,.413,.134)*.713*exp(-4.711*d);
    c = mix(c,vec3f(1.34,.944,.524)+.295*sin(p.y*17.),1.-smoothstep(.082,.083,d));
    c = mix(c,vec3f(.674,.186,.343),.726*smoothstep(.582,.822,haze));
    for (var i=0;i<5;i++){
      c = skyline(p,f32(i),c);
    }
    let glow = vec3f(.772,.238,.135)*exp(-7.3*d);
    c += glow+vec3f(.536,.123,.285)*exp(-13.2*abs(p.y+.236))*.492;
    return pigment(c);
  }
`
