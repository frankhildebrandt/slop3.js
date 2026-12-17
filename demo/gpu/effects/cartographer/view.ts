import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { compass } from './compass.js'

export const view = skyNoiseWgsl + /* wgsl */ `
  fn depth(x: i32,y: i32) -> f32 {
    if(x<0 || y<0 || x>63 || y>47){return -53.;}
    return motion.data[3+y*16+x/4][x%4];
  }

  fn sounding(p: vec2f) -> f32 {
    let i = vec2i(floor(p));
    let f = fract(p);
    return mix(mix(depth(i.x,i.y),depth(i.x+1,i.y),f.x),
      mix(depth(i.x,i.y+1),depth(i.x+1,i.y+1),f.x),f.y);
  }

  fn stroke(width: f32,offset: f32) -> f32 {
    return 1.-smoothstep(width,width+1.24/u.size.y,abs(offset));
  }
` + compass + /* wgsl */ `
  fn reliefMarks(grid: vec2f, height: f32) -> f32 {
    let cell = grid/6.;
    let seed = hash(floor(cell));
    let at = fract(cell)-.5+.109*vec2f(cos(47.*seed),sin(19.*seed));
    let peak = at.y+.28-abs(at.x)*1.51;
    let ridge = 1.-smoothstep(.017,.041,abs(peak));
    let shadow = step(0.,at.x)*step(.0,peak)*step(.54,fract(19.*at.x));
    return (ridge+.6*shadow)*step(at.y,.23)*smoothstep(.23,.59,seed)*smoothstep(3.,7.,height);
  }

  fn chart(grid: vec2f, grain: f32) -> vec3f {
    let rough = skyCloud(grid*.31,1.)-.5;
    let q = grid*.25+vec2f(32.,24.)+.47*vec2f(rough,skyNoise(grid*.63)-.5);
    let d = sounding(q);
    let sea = mix(vec3f(.018,.087,.164),vec3f(.025,.434,.467),smoothstep(-54.,.5,d));
    let vellum = vec3f(1.016,.874,.623);
    let soil = mix(vellum,vec3f(.776,.474,.261),saturate(d*.037+.42*rough));
    let contour = abs(fract(.231*d)-.5);
    let slopes = sounding(q+vec2f(.28)) - sounding(q-vec2f(.28));
    let peaks = skyCloud(grid*vec2f(.17,.089)+.056*d,1.);
    let hatching = .113*step(.794,fract((grid.x+.41*grid.y)*.791+rough));
    let relief = .167*clamp(slopes,-1.,1.)+.25*(peaks-.5)+.127*rough;
    let land = soil+relief*(.35+.65*smoothstep(1.,9.,d))-hatching*saturate(-slopes)-.372*reliefMarks(grid,d);
    let shore = smoothstep(-.4,.51,d);
    let etch = (1.-smoothstep(.013,.083,contour))*smoothstep(-48.,-8.,d);
    var c = mix(sea,land,shore)+mix(vec3f(.11,.226,.194),vec3f(-.139,-.161,-.12),shore)*etch;
    c += vec3f(.028,.419,.44)*exp(-abs(d+2.)*.562);
    c += vellum*stroke(.343,d)*.596;
    let guides = abs(fract(grid/28.)-.5);
    c += vec3f(.894,.902,.723)*(1.-smoothstep(.0008,.005,min(guides.x,guides.y)))*.146;
    c += .045*grain+.117*rough+.069*(peaks-.5);
    return c;
  }

  fn course(p: vec2f, ship: vec4f, chartColor: vec3f) -> vec3f {
    let route = motion.data[1]/192.;
    let v = route.zw-route.xy;
    let delta = p-route.xy;
    let t = saturate(dot(delta,v)/dot(v,v));
    let d = length(delta-v*t);
    let ink = vec3f(1.23,.522,.173);
    let dash = step(.342,fract(t*19.));
    var c = mix(chartColor,vec3f(.097,.05,.086),dash*stroke(.0047,d));
    c = mix(c,ink,dash*stroke(.0026,d));
    let point = length(p-route.zw);
    c += ink*(stroke(.002,point-.017)+stroke(.002,length(delta)-.01)+exp(-78.*point));
    let xy = p-ship.xy;
    let bearing = normalize(v);
    let along = dot(xy,bearing);
    let across = dot(xy,vec2f(-bearing.y,bearing.x));
    let size = min(.189,.237*u.size.x/u.size.y);
    let offset = vec2f(along,across)/size;
    c *= 1.-.78*exp(-length((xy-vec2f(.021,-.016))*vec2f(1.,2.))/size*2.);
    let wake = abs(offset.y)+min(.0,offset.x)*.241-.23;
    let ripple = .54+.46*sin(offset.x*26.+u.time*4.+abs(offset.y)*9.);
    c += vec3f(.382,.912,.95)*exp(-abs(wake)*18.-abs(offset.x)*1.02)*ripple;
    return c;
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let ship = motion.data[0];
    let grid = p*vec2f(192.,-192.)/ship.w+motion.data[2].xy;
    let grain = hash(floor(pixel.xy))-.5;
    var c = chart(grid,grain);
    c = course(p,ship,c);
    c = compass(p,ship.z,c);
    let margin = u.size*.5/u.size.y-abs(p);
    let edge = min(margin.x,margin.y);
    let ticks = step(.56,fract(select(p.x,p.y,margin.x<margin.y)*41.));
    let border = stroke(.0012,edge-.021)+stroke(.00084,edge-.032)+ticks*stroke(.0021,edge-.026);
    c = mix(c,vec3f(.97,.778,.461),.69*border);
    return pigment(c);
  }
`
