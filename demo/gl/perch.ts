/** Complete the portrait below the fan where a narrow crop shows the feet. */
export const perch = /* glsl */ `
  vec3 roost(vec3 bg, vec2 p) {
    vec2 foot = vec2(abs(p.x+.034), p.y+.683);
    vec3 brass = mix(vec3(.425,.158,.036),vec3(1.,.817,.339),.5+.5*sin(p.x*39.+.6));
    if (foot.y < .044) {
      float radius = length(vec2(p.x+.034,foot.y*7.));
      float gilt = min(abs(radius-.261),abs(radius-.239));
      vec3 enamel = mix(vec3(.014,.064,.139),vec3(.047,.239,.237),.36+.44*cos(57.*foot.x));
      vec3 top = mix(enamel,brass,ink(gilt-.004));
      top *= 1.-.67*falloff(foot*vec2(4.5,53.));
      float post = foot.x-.104-.088*exp(-abs(foot.y+.052)*29.);
      vec3 fluted = mix(enamel,brass,.22+.22*cos(337.*foot.x));
      fluted *= .41+.59*exp(-11.*abs(foot.y+.132));
      bg = mix(bg,fluted,ink(max(post,foot.y+.027)));
      float border = length(vec2(p.x+.034,min(0.,foot.y+.034)*7.));
      vec3 rim = mix(enamel,brass,ink(abs(border-.281)-.009));
      bg = mix(bg,rim,ink(max(border-.287,foot.y)));
      bg = mix(bg,top,ink(radius-.287));
    }
    float leg = line(foot,vec2(.069,.146),vec2(.082,.01))-.011;
    float toe = min(line(foot,vec2(.082,.011),vec2(.142,-.005)),
                    line(foot,vec2(.082,.011),vec2(.049,-.008)))-.006;
    bg = mix(bg,brass*(.78+.22*sin(281.*p.y)),ink(min(leg,toe)));
    vec2 wing = turn(.267)*(foot-vec2(.142,.286));
    vec2 q = wing*vec2(1.23,.697);
    float d = length(q)-.127;
    float shaft = atan(q.x,.17-q.y);
    float feather = fract(shaft*4.8+.28);
    float layer = fract(wing.y*16.+.8*feather*(1.-feather));
    vec3 silk = mix(vec3(.015,.083,.194),vec3(.019,.483,.392),.67*layer+.21*feather);
    silk += vec3(.657,.472,.073)*(.61*pow(layer,7.)+.31*pow(feather,12.));
    silk += vec3(.158,.214,.147)*exp(-72.*abs(d));
    return mix(bg,silk,ink(d));
  }
`
