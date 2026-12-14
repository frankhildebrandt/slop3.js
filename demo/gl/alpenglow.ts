export const alpenglow = /* glsl */ `
  vec3 dawn(vec2 p, vec2 sun) {
    float horizon = smoothstep(.0, .55, p.y);
    vec3 sky = mix(vec3(1.,.49,.38), vec3(.225,.193,.49), horizon);
    vec2 v = p * vec2(2.6,26.) - vec2(time*.035,0.);
    float cirrus = s3Noise(v) * .56 + s3Noise(v*2.3)*.28 + .16*s3Noise(v*6.9);
    sky += vec3(.5,.24,.148) * smoothstep(.43,.79, cirrus) * (1. - horizon*.73);
    vec2 dist = p-sun;
    sky += vec3(.97,.67,.39) * (.61*falloff(dist*4.7) + .34*falloff(dist*11.));
    for(int i=2;i>=0;i--) {
      float a = float(i);
      float ridge = .10 + .06*a - .18*abs(p.x-.27+a*.33)
        + .148 * s3Noise(vec2(4.3*p.x,a+.5)) + .047*s3Noise(vec2(21.*p.x,a))
        + .016*s3Noise(vec2(83.*p.x,a));
      vec3 haze = mix(vec3(.39,.27,.48),vec3(.98,.51,.41),.56+.22*a);
      sky = mix(sky,haze,ink(p.y-ridge) * (.30-.04*a));
    }
    return mix(sky,vec3(1.1,1.,.82),ink(length(dist)-.048));
  }

  vec3 highlands(highp sampler2D heights, vec2 p, vec2 sun, vec3 sky) {
    float pitch = 1620. / size.y;
    vec2 span = pitch * size;
    vec3 eye = vec3(span.x * .5 + look.x * 46., 390. + look.y * 42., 35. + 90.*travel + 22.*sin(.27*time));
    vec3 ray = vec3(p.x, p.y-.038, 1.);
    float farZ = min(span.y-eye.z, (.49*span.x-abs(eye.x-span.x*.5))/max(.00001,abs(ray.x)));
    float closest = 0., t = 0.;
    bool hit = false;
    for (int i=0;i<48;++i) {
      vec3 samplePoint = eye + ray*t;
      float h = s3Height(heights,samplePoint.xz/span,0.) * .25;
      if (samplePoint.y <= h) { hit = true; break; }
      closest = t;
      t += clamp(.54*(samplePoint.y-h), 12., 72.);
      if (t > farZ) break;
    }
    if (!hit) return sky;
    for (int i=0;i<6;++i) {
      float mid = (closest+t)*.5;
      vec3 testPoint = eye+ray*mid;
      if (s3Height(heights,testPoint.xz/span,0.)*.25 > testPoint.y) t=mid;
      else closest=mid;
    }
    vec3 pos = eye + ray*t;
    vec2 uv = pos.xz/span;
    vec3 n = ridgeNormal(heights,uv,pitch*4.);
    vec3 light = normalize(vec3(-.76, sun.y*1.82, .47));
    vec3 local = vec3(pos.x-.5*pitch, .25*s3Height(heights,uv,0.), pos.z-.5*pitch);
    float lit = ridgeLight(heights,local*4.,light,pitch*4.,3100.);
    float sunlit = max(0.,dot(n,light))*lit;
    float strata = .45*s3Noise(pos.xz*.22) + .55*s3Noise(vec2(.067*pos.x,pos.y*.3));
    vec3 basalt = mix(vec3(.165,.119,.206),vec3(.443,.294,.292),strata);
    float cover = clamp(dial.z + (pos.y - 285.)*.00155, 0., 1.);
    vec4 frost = snowDrift(pos, n, cover, smoothstep(.26,.62,n.y), t/size.y);
    vec3 rock = mix(basalt,frost.rgb, frost.a);
    vec3 color = rock * (vec3(.38,.45,.79)*(.58+.44*n.y) + vec3(1.83,1.11,.68)*sunlit);
    color += vec3(.92,.28,.12)*sunlit*.43;
    float depth = smoothstep(130.,max(131.,farZ),t);
    vec3 haze = mix(vec3(.69,.406,.597),vec3(1.12,.628,.43),falloff((p-sun)*3.1));
    return mix(color, haze, depth*.58);
  }
`
