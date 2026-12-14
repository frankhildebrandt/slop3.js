/** Sort the front and back arcs of the instrument against its central crystal in view space. */
export const armillary = /* glsl */ `
  vec3 brass(float rim, float h, float angle) {
    vec3 metal = mix(vec3(.113,.026,.012), gold, .47 + .41 * sin(angle + 1.));
    metal *= .3 + .67 * smoothstep(-.82,.0,rim) + .21 * h;
    metal += vec3(1.,.861,.51) * (trim(rim - .43,.29) + .74 * trim(rim + .81,.15));
    metal += vec3(.029,.36,.45) * trim(rim + .38,.29);
    return metal;
  }

  void meridian(inout vec4 scene, vec2 p, float radius, float width, float roll, float tilt) {
    vec2 q = turn(roll) * p;
    q.y /= cos(tilt);
    float d = length(q) - radius;
    float z = 4.75 - q.y * sin(tilt) * 4.75 / focal;
    if (z > scene.a || abs(d) > width + .006) return;
    float a = atan(q.y,q.x);
    float tick = trim(fract(a * 22.9183) - .5,.162);
    float rim = d / width;
    vec3 metal = brass(rim,cos(a),a + roll);
    metal *= 1. - tick * step(.04,rim) * .65;
    metal += gold * trim(fract(3.82 * a) - .5,.115) * trim(rim,.43);
    float shine = pow(max(.0,cos(3. * a - time + roll)),46.);
    metal += vec3(1.,.875,.6) * .94 * shine;
    float thickness = mix(1., cos(tilt), abs(sin(a)));
    scene = mix(scene,vec4(metal,z),ink((abs(d) - width) * thickness));
  }

  void instrument(inout vec4 scene, vec2 p) {
    float t = time * .42 + travel * 1.84;
    float x = abs(p.x);
    vec2 axis = p - vec2(0., -.086 + .006 * sin(t * 2.));
    float foot = length(vec2(p.x,(p.y + .255) * 4.25));
    if (foot < .244) {
      float stepEdge = fract(foot * 19.);
      vec3 stone = slate * (.46 + .53 * sin(24. * foot));
      stone += gold * (.28 * trim(stepEdge - .88,.1) + .64 * trim(foot - .197,.004));
      scene = vec4(stone,4.74 + p.y * .18 - .096 * floor((.245 - foot) * 19.));
    }
    vec2 stand = vec2(x, p.y + .225);
    float base = length(stand * vec2(1.,4.));
    if (base < .128 || (x < .022 && abs(stand.y) < .043)) {
      vec3 bronze = brass(cos(base * 92.), .4,16. * p.x) * .49;
      scene = vec4(bronze,4.5 - stand.y * 8.);
    }
    float r = length(axis);
    vec3 glow = vec3(.017,.78,1.);
    scene.rgb += glow * .35 * falloff(axis * 8.3);
    if (r < .064) {
      vec2 uv = axis / .064;
      float nz = sqrt(max(.0,1. - dot(uv,uv)));
      float w = atan(uv.y,uv.x);
      float whirl = s3CloudShape(uv * 2.3 + nz + vec2(0.,time * .26),1.);
      float arc = abs(sin(w * 4. + 4. * nz + time));
      vec3 earth = mix(vec3(.002,.033,.165),glow, smoothstep(.21,.74,whirl));
      earth += glow * (.37 * arc + .84 * pow(1. - nz,2.));
      earth += vec3(.97,.99,.87) * falloff((uv - vec2(.25,.43)) * 5.);
      scene = vec4(earth,4.75 - .34 * nz);
    }
    meridian(scene,axis,.166,.009,-.32, .07);
    meridian(scene,axis,.149,.011,.55 + .21 * sin(t), 1.03);
    meridian(scene,axis,.14,.009,-1.22 + .19 * cos(t), -.96);
    meridian(scene,axis,.116,.006,t, 1.23);
    meridian(scene,axis,.084,.003,-t,.35);
    vec2 jewel = axis - .166 * vec2(cos(.86),sin(.86));
    scene.rgb += vec3(1.,.735,.29) * (falloff(jewel * 56.) + .59 * falloff(jewel * vec2(8.,437.)));
  }
`
