export const train = /* glsl */ `
  vec3 ocellus(vec3 base, vec2 p, float width, float shine) {
    vec2 q = p * vec2(1.41, 1.66);
    float r = length(q);
    vec3 amber = mix(vec3(.87,.353,.048),vec3(1.,.908,.305), .45 + .39 * sin(4.6*q.x - 1.5*q.y + shine));
    vec3 ring = mix(amber,vec3(.035,.301,.234), smoothstep(.86,.91,r));
    ring = mix(ring,vec3(.08,.882,.704), smoothstep(.73,.78,r) * (1.-smoothstep(.81,.85,r)));
    ring = mix(ring, vec3(.037,.655,1.) * (.94-.48*q.y), ink((r-.664)*width));
    float blue = length((q - vec2(0.,-.063)) * vec2(.9,1.05));
    vec3 heart = mix(vec3(.027,.017,.136), vec3(.135,.121,.602), smoothstep(-.3,.51,q.y));
    heart += vec3(.11,.31,.45)*falloff((q-vec2(-.22,.16))*6.);
    float notch = .145*falloff((q+vec2(0.,.373))*vec2(7.,4.));
    ring = mix(ring,heart,ink((blue+notch-.456)*width));
    return mix(base,ring,ink((r-1.)*width));
  }

  vec3 plume(vec3 garden, vec2 p, float row, vec3 sun, float rank) {
    float fan = .59 + 1.44 * dial.z + .059*row + .032 * sin(.68*time + row);
    float da = fan / (12. - row * 1.5);
    float theta = atan(p.x,p.y);
    float index = floor(theta / da + .5 + mod(row,2.)*.5) - mod(row,2.)*.5;
    if (rank > .5) index += theta/da < index ? -1. : 1.;
    float seed = s3Hash(vec2(index,row));
    float angle = index * da + .013*sin(index*2.71 + row*3.27 + time*1.8);
    if (abs(index*da) > fan+.015) return garden;
    float radius = (.751 - .13*row) * (1. + .025*sin(index*3.73 + row*1.67));
    float width = radius * (.09 + row*.014) * (.76+.24*dial.z);
    vec2 local = turn(angle) * p;
    local.x += .036 * local.y * sin(local.y*7. + index*2.1 + row + time*1.52);
    float edge = (radius - local.y) / width;
    float x = local.x / width;
    if (edge < -.035 || abs(x) > 1.39 || edge > 8.75) return garden;
    float barbs = local.y/width - .72*abs(x) + .35*x*x;
    float fine = sin(67.*barbs + 3.*sin(3.*barbs));
    float rib = .5 + .5*cos(157.*barbs+1.5*seed);
    float span = (.027 + 1.078*sqrt(max(0.,1.-pow(clamp(1.-edge,0.,1.),2.)))) * (1.-.65*smoothstep(1.7,7.7,edge));
    float cut = max(abs(x)-span + .129*fine+.07*rib,-edge+.019*rib);
    float flash = angle*3. - row + dial.w*6. - .6*time;
    vec3 green = mix(vec3(.008,.339,.324),vec3(.088,.702,.39),.5+.5*sin(flash+barbs*.92));
    vec3 vane = mix(green,vec3(.023,.17,.414), smoothstep(.19,.96,abs(x)));
    vane = mix(vane,vec3(.42,.8,.23),smoothstep(.89,1.2,abs(x)));
    vane = ocellus(vane,vec2(x, edge-1.062),width,flash);
    vane *= .75 + .13*fine + .22*rib + .09*sin(5.*x+seed*18.);
    float spine = (1.-smoothstep(.008,.045,abs(x))) * smoothstep(1.5,1.8,edge);
    vane += vec3(.72,.562,.147)*spine;
    vec3 n = normalize(vec3(x*.83,.16*cos(4.3*edge),.94));
    float crease = .136*abs(x) - .078 + .046*fine;
    vane = paintCeramic(vane,crease*dial.x,n);
    vec3 localSun = vec3(turn(angle)*sun.xy,sun.z);
    vane += silk(n,vec3(0.,0.,1.),localSun,.88+.18*sin(3.*x+flash)+.023*fine,vane) * (1.54*dial.y);
    vane *= .67+.33*smoothstep(.26,1.57,edge)+.51*exp(-3.*edge);
    vane *= 1.-.44*smoothstep(1.56,2.87,edge);
    garden *= 1.-.43*exp(-6.*max(0.,cut));
    return mix(garden, vane, ink(cut*width));
  }
`
