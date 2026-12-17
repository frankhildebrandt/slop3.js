export const view = /* wgsl */ `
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
    return 1.-smoothstep(width,width+.0016,abs(offset));
  }
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let ship = motion.data[0];
    let grid = p*vec2f(192.,-192.)/ship.w+motion.data[2].xy;
    let q = grid*.25+vec2f(32.,24.);
    let d = sounding(q+vec2f(.093*sin(3.*q.y),.11*sin(4.*q.x)));
    let sea = mix(vec3f(.028,.102,.193),vec3f(.011,.48,.54),smoothstep(-54.,.5,d));
    let vellum = vec3f(1.,.823,.577);
    let contour = abs(fract(.231*d)-.5);
    let etch = .15*(1.-smoothstep(.02,.12,contour))*smoothstep(-44.,-.53,d);
    var c = mix(sea, mix(vellum,vec3f(.64,.374,.207),d/24.),smoothstep(-.4,.51,d));
    c += vec3f(.327,.873,.923)*stroke(.39,d+2.)*.71;
    let lines = abs(fract(grid/22.)-.5);
    c += vec3f(.76,.985,1.)*step(min(lines.x,lines.y),.0062)*.124;
    c += etch-.09*hash(floor(pixel.xy));
    let route = motion.data[1];
    let v = route.zw-route.xy;
    let delta = p*192.-route.xy;
    let t = clamp(dot(delta,v)/dot(v,v),.0,1.);
    c = mix(c,vec3f(1.,.458,.222),step(length(delta-v*t),.59)*step(.38,fract(t*19.)));
    c += vec3f(1.,.465,.139)*stroke(.002,length(p-route.zw/192.)-.012);
    c *= 1.-.73*exp(-length((p-ship.xy)*vec2f(14.,42.)));
    let center = vec2f(-min(.536,.325*u.size.x/u.size.y),-.238);
    let a = p-center;
    let r = length(a);
    let theta = atan2(a.x,a.y);
    let rays = pow(abs(cos(theta*4.)),12.);
    let needle = .022+.113*rays*(.72+.28*cos(theta*4.));
    let ticks = step(.67,cos(32.*theta))*step(.117,r)*step(r,.129);
    let rings = stroke(.0018,r-.115)+stroke(.0007,r-.137);
    c = mix(c,vec3f(.076,.097,.171),.86*step(r,.137));
    c = mix(c,vellum,clamp(ticks+rings+step(r,needle)*(.49+.51*step(0.,sin(8.*theta))),.0,1.));
    c += vec3f(.64,.264,.098)*exp(-r*36.);
    return finish(c,pixel.xy);
  }
`
