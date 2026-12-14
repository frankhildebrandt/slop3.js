/** A swept racing hull, two ceramic engine housings and short blue exhaust cones. */
export const racer = /* glsl */ `
  void speeder(inout vec4 scene, vec2 q, float thrust, float depth) {
    float side = sign(q.x);
    vec2 p = vec2(abs(q.x),q.y);
    vec3 cyan = vec3(.018,.69,1.), orange = vec3(1.,.184,.014);
    float edge = max(p.x - .308, max(.45 * p.x + p.y - .086, -.85 * p.y - .038 - .14 * p.x));
    float groove = step(.54,fract(p.x * 84.));
    vec3 wing = mix(vec3(.076,.034,.114),vec3(.69,.64,.87),step(-.07,p.y));
    wing += .17 * side * vec3(.86,.52,.19);
    wing = mix(wing,orange,step(.211,p.x) * step(p.x,.267));
    wing += vec3(1.,.78,.35) * exp(-abs(.45 * p.x + p.y - .082) * 355.);
    wing += cyan * groove * exp(-abs(p.y + .069) * 455.);
    float fin = max(abs(p.x - .222 - .39 * p.y) - (.019 - p.y * .09),abs(p.y - .025) - .079);
    fin = max(fin, p.y + .65 * (p.x - .257) - .099);
    float strut = max(abs(p.x - .24 - .2 * p.y) - .004, abs(p.y) - .073);
    wing = mix(wing,mix(orange,vec3(.24,.028,.09),step(p.x, .222 + .39 * p.y)),ink(fin));
    wing += vec3(1.,.54,.19) * exp(-abs(fin + .001) * 640.);
    float body = min(edge,min(strut,fin));
    float spine = max(p.x - .083 + .39 * p.y,abs(p.y - .013) - .08);
    vec3 hull = mix(vec3(.19,.083,.17),vec3(.85,.83,.96),smoothstep(-.28,.22,p.y * 2. + .04 * side));
    hull = mix(hull,orange,step(.016,p.x) * step(p.x,.036 + .076 * p.y));
    float glass = length((p - vec2(0.,.055)) * vec2(.92,1.18)) - .056;
    vec3 canopy = mix(vec3(.012,.014,.085),vec3(.11,.14,.32),smoothstep(.046,.085,p.y));
    canopy += vec3(1.,.38,.09) * exp(-abs(glass + .002) * 592.);
    canopy += vec3(.35,.75,1.) * exp(-abs(p.y - .058 - .34 * p.x) * 343.);
    hull = mix(hull, canopy, ink(glass));
    float panel = box(p + vec2(0.,.035),vec2(.063,.024)) - .007;
    hull = mix(hull,vec3(.018,.012,.066) + vec3(.5,.097,.075) * groove * .4,ink(panel));
    hull += vec3(1.,.03,.095) * exp(-abs(p.y + .015) * 310.) * step(p.x,.064);
    spine = min(spine, glass - .002);
    hull += vec3(.94,.42,.13) * exp(-abs(spine + .002) * 570.);
    wing = mix(wing,hull,ink(spine));
    body = min(body,spine);

    vec2 c = p - vec2(.142,-.029);
    float r = length(c * vec2(.95,1.16));
    float pod = min(r - .076,max(abs(c.x + .032 + .31 * c.y) + c.y * .13 - .049, abs(c.y - .052) - .057));
    vec3 caseColor = mix(vec3(.3,.07,.079),vec3(1.,.37,.054),smoothstep(-.055,.044,c.y));
    caseColor = mix(caseColor,vec3(.84,.89,.99),step(.019,abs(c.x)) * step(.048,abs(c.y)));
    float ridge = c.x + .36 * c.y;
    caseColor *= .54 + .46 * smoothstep(-.042,.072, side * ridge + .53 * c.y);
    caseColor *= .5 + .5 * smoothstep(.0,.002,abs(c.y + ridge * .33 - .079));
    if (abs(ridge + .032) < .022 && c.y > .065) {
      float vent = step(.58,fract(139. * c.y + 31. * ridge));
      caseColor = mix(caseColor,vec3(.038,.015,.069),vent);
    }
    caseColor += vec3(.95,.86,.52) * exp(-abs(pod + .003) * 410.);
    vec3 nozzle = vec3(.015,.012,.053) + .19 * step(.55,fract(atan(c.y,c.x) * 2.55));
    nozzle += vec3(.33,.18,.35) * exp(-abs(r - .051) * 450.);
    nozzle += cyan * 1.2 * exp(-abs(r - .039) * 424.);
    nozzle += cyan * 1.4 * exp(-abs(r - .022) * 215.);
    nozzle += vec3(.94,1.4,1.63) * falloff(c * vec2(36.,49.));
    caseColor = mix(caseColor,nozzle,ink(r - .059));
    wing = mix(wing,caseColor,ink(pod));
    body = min(body,pod);
    scene = mix(scene,vec4(wing, depth),ink(body));
    float flame = max(-c.y,0.);
    float reach = .09 + .34 * thrust;
    float plume = falloff(vec2((c.x - flame * .36) * 30., flame / reach * 1.7));
    float flicker = .92 + .08 * sin(77. * time - flame * 74.);
    scene.rgb += vec3(.039,.45,1.) * .46 * falloff(c * vec2(15.,19.));
    scene.rgb += vec3(.17,.63,1.) * plume * flicker * smoothstep(-.013,.075,-c.y);
    scene.rgb += cyan * (.24 + .5 * thrust) * exp(-abs(c.y) * 402. - abs(c.x) * 5.);
    scene.rgb += vec3(1.,.12,.028) * falloff((p - vec2(.245,.084)) * 57.);
  }
`
