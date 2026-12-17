export const plumage = /* glsl */ `
  vec3 crest(vec3 bg, vec2 p) {
    vec2 v = p - vec2(-.043,.049);
    float angle = atan(v.x,v.y) + .27;
    float id = clamp(floor(angle * 4.4 + .5), -3., 3.);
    vec2 q = turn(id/4.4 - .27) * v;
    q.y -= .132 - .004 * id*id;
    float stem = line(q, vec2(0.,-.13), vec2(0.,-.005))-.0019;
    float tuft = length(q*vec2(1.28,.71))-.016;
    bg = mix(bg, vec3(.107,.057,.022),ink(min(stem,tuft)-.002));
    bg = mix(bg, vec3(1.,.782,.301),ink(min(stem,tuft)));
    bg = mix(bg, vec3(.03,.214,.79),ink(tuft+.0032));
    return mix(bg,vec3(.26,1.,.92),ink(length(q-vec2(-.002,.006))-.0058));
  }

  vec3 crown(vec3 bg, vec2 p) {
    vec2 head = (p-vec2(.028,.156)) * turn(.062*sin(time*1.77) + .075*look.x);
    if (head.y > .047) bg = crest(bg, head);
    vec2 b = head-vec2(.079,-.009);
    float beak = max(abs(b.y+2.9*b.x*b.x)-.033+.34*b.x,abs(b.x-.042)-.057);
    vec3 bill = mix(vec3(.782,.304,.037),vec3(1.,.919,.585),smoothstep(-.02,.013,b.y));
    bill *= 1.-.52*ink(abs(b.y+.009+.12*b.x)-.0018);
    bg = mix(bg,bill,ink(beak));
    float height = clamp((p.y+.33)*2.,0.,1.);
    float axis = -.041 - .056*sin(height*4.18);
    float radius = .062 + .123 * (1.-smoothstep(-.427,-.068,p.y));
    float x = (p.x-axis)/radius;
    float neck = max(abs(p.x-axis)-radius, p.y-.15);
    float breast = length((p-vec2(-.041,-.396))*vec2(.97,.904))-.178;
    if (p.y < -.39) neck = breast;
    float skull = length(head*vec2(.945,1.05))-.095;
    float d = min(skull,neck)-.019*falloff(head*vec2(12.,15.));
    bg *= 1.-.75*exp(-33.*max(0.,d));
    if (d > .004) return bg;
    float facing = mix(x,head.x*9.,smoothstep(.055,.137,p.y));
    facing = mix(facing,(p.x+.041)/.179,1.-smoothstep(-.383,-.243,p.y));
    vec3 plumage = mix(vec3(.024,.063,.36),vec3(.01,.415,.971),falloff(vec2(facing+.31,.43)));
    plumage += vec3(.02,.43,.255)*exp(-19.*abs(d))*smoothstep(-.68,.48,p.x*6.);
    vec2 scales = vec2(facing*3.84, p.y*28.);
    float layer = floor(scales.y);
    float u = fract(scales.x+.5*layer)-.5;
    float shell = fract(scales.y-.89*u*u+.29*cos(2.8*facing));
    float feather = sin(72.*u + 36.*shell);
    plumage *= .77 + .37*shell + .036*feather + .216*falloff(vec2(6.*facing,.32));
    plumage += vec3(.03,.48,.44)*smoothstep(.86,1.,shell) * (1.-smoothstep(-.24,.066,p.y));
    float throat = (1.-smoothstep(.32,.86,abs(facing))) * (1.-smoothstep(-.409,-.15,p.y));
    plumage = mix(plumage,vec3(.07,.882,.66)*(.61+.33*shell),.63*throat);
    float collar = p.y + .175 - .064 * facing * facing;
    float stud = length(vec2(fract(facing*6.)-.5,(collar+.027)*78.));
    float trim = min(abs(collar)-.0051,abs(collar+.015)-.002);
    vec3 gold = mix(vec3(.746,.329,.051), vec3(1.,.93,.514),.5+.5*cos(13.*facing));
    plumage = mix(plumage,gold,ink(min(trim,(stud-.26)*.01)));
    float brooch = abs(p.x-axis) + .74*abs(p.y+.217);
    plumage = mix(plumage,gold,ink(brooch-.032));
    plumage = mix(plumage,vec3(.036,.679,.62),ink(brooch-.024));
    plumage += vec3(.83)*falloff((p-vec2(axis-.006,-.204))*181.);
    vec2 e = head-vec2(.024,.014);
    float masque = length(vec2(e.x,2.21*e.y))-.057;
    masque = min(masque,line(e,vec2(-.034,.014),vec2(-.081,.031))-.007);
    plumage = mix(plumage,vec3(.946,.977,.893),ink(masque));
    plumage = mix(plumage,vec3(.056,.022,.049),ink(length(e)-.021));
    plumage = mix(plumage,vec3(.99,.59,.178),ink(length(e)-.0147));
    plumage = mix(plumage,vec3(.016,.031,.08),ink(length(e-vec2(.003,0.))-.0115));
    plumage += vec3(1.)*ink(length(e-vec2(.006,.006))-.0047);
    plumage *= .41+.59*smoothstep(-.59,-.34,p.y);
    plumage += vec3(.92,.655,.117)*exp(-630.*abs(d)) * smoothstep(.08,.21,p.y);
    return mix(bg, plumage, ink(d));
  }
`
