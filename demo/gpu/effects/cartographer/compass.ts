/** Brass azimuth ring and a freely rotating two-tone needle, clockwise from north. */
export const compass = /* wgsl */ `
  fn compass(p: vec2f, heading: f32, base: vec3f) -> vec3f {
    let aspect = u.size.x/u.size.y;
    let radius = min(.143,.132*aspect);
    let rose = vec2f(-min(.624,.301*aspect),.386-radius*.85);
    let q = (p-rose)/radius;
    let r = length(q);
    let direction = q/max(r,.0001);
    let angle = atan2(q.x,q.y);
    let rays = abs(sin(8.*angle))*r;
    let brass = vec3f(1.09,.805,.428);
    let jet = vec3f(.061,.098,.161);
    var c = base+brass*.142*stroke(.008/radius,rays);
    c *= 1.-.812*exp(-7.*max(.0,length(q-vec2f(.093,-.159))-1.));
    if(r>1.035) { return c; }
    let light = dot(direction,vec2f(-.73,.68));
    c = jet+.09*saturate(light)+vec3f(.016,.047,.061)*sin(67.*r);
    let gold = brass*(.81+.417*light+.28*sin(r*124.));
    let large = step(.972,cos(angle*8.));
    let tick = step(.84,cos(64.*angle))*step(.833-.11*large,r);
    if(r>.94 || tick>.5 || abs(r-.694)<.012 || abs(r-.913)<.012) { c = gold; }
    let tooth = .15+pow(abs(cos(4.*angle)),11.)*(.487+.15*cos(4.*angle));
    if(r<tooth) { c = brass*(.4+.431*step(.0,sin(8.*angle))+.14*light); }
    let axis = vec2f(sin(heading),cos(heading));
    let along = dot(q,axis);
    let across = dot(q,vec2f(-axis.y,axis.x));
    if (abs(across)+abs(along)*.13<.111) {
      c = select(vec3f(.503,.872,.891),vec3f(1.3,.196,.067),along>0.);
      c *= .73+.34*step(0.,across);
    }
    if(r<.113) { c = gold+.19; }
    return c;
  }
`
