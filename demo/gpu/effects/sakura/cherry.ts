/** Tapering twigs, five-lobed blossoms and loose petals share one instanced quad. */
export function cherry() {
  const wood: number[] = [], bloom: number[] = []
  let seed = 741
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647

  function shoot(x: number, y: number, angle: number, span: number, depth: number) {
    const dx = span * Math.cos(angle), dy = span * Math.sin(angle)
    const thickness = .00121 * (depth * depth + 1)
    wood.push(x + dx / 2, y + dy / 2, .56 * span, -thickness, angle, rand(), 0, 0)
    if (depth < 3) {
      for (let k = 0; k < 11; k++) {
        const t = rand(), r = .008 + .014 * rand()
        bloom.push(x + t * dx + (rand() - .5) * .094, y + t * dy + (rand() - .5) * .092,
          r, r, rand() * 6.28, rand(), 1, rand())
      }
    }
    if (!depth) return
    const turn = (rand() - .5) * .85
    shoot(x + dx, y + dy, angle + turn, span * .77, depth - 1)
    shoot(x + dx, y + dy, angle + turn + (rand() < .5 ? 1 : -1) * .78, span * .59, depth - 1)
  }

  const trunk = [[-.091, -.12], [.019, .061], [.057, .128], [.05, .19], [.127, .299], [.166, .41]]
  for (let i = 1; i < trunk.length; i++) {
    const [x, y] = trunk[i - 1], [u, v] = trunk[i]
    wood.push((x + u) / 2, (y + v) / 2, .61 * Math.hypot(u - x, v - y),
      -.058 / (1 + .38 * i), Math.atan2(v - y, u - x), rand(), 0, 0)
  }
  shoot(.05, .19, .63, .098, 4)
  shoot(.127, .299, -.21, .134, 4)
  shoot(.13, .31, .36, .146, 4)
  shoot(.166, .41, 1.01, .091, 4)
  shoot(.06, .214, 1.96, .138, 4)
  for (let i = 0; i < 124; i++) {
    const r = .004 + .012 * rand()
    bloom.push(rand(), rand(), r, r * .59, rand() * 6.28, rand(), 2, rand())
  }
  return wood.concat(bloom)
}

export const petals = /* wgsl */ `
  struct Twig {
    @builtin(position) clip: vec4f,
    @location(0) local: vec2f,
    @location(1) style: vec4f,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Twig {
    let leaf = corner(id*2u);
    let ink = corner(id*2u+1u);
    let uv = array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(1,1),vec2f(-1,-1),vec2f(1,1),vec2f(-1,1))[i];
    let aspect = u.size.x/u.size.y;
    let scale = min(1.,aspect*.71);
    var center = vec2f(leaf.x*scale-min(.845,aspect*.5),leaf.y)+u.look*.05;
    var a = ink.x;
    if (ink.z>1.5) {
      let speed = .4+ink.y;
      let path = fract(leaf.xy+u.time*speed*vec2f(.049,-.119));
      center = (path-.5)*vec2f(aspect+.39,1.13)+vec2f(.092,.054)*sin(3.8*path.yx+a+u.time);
      a += speed*u.time*2.;
    }
    let d = abs(leaf.zw)*uv;
    let stretch = vec2f(scale,select(1.,scale,ink.z>.5));
    let p = center+stretch*vec2f(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a));
    return Twig(vec4f(p*vec2f(2./aspect,2.),.01,1.),uv,ink);
  }

  @fragment fn fragment(input: Twig) -> @location(0) vec4f {
    let q = input.local;
    let style = input.style;
    if (style.z<.5) {
      let bark = vec3f(.101,.045,.115)+vec3f(.132,.046,.066)*step(.51,q.y);
      return vec4f(bark,1.-smoothstep(.65,.84,abs(q.y)+q.x*.14));
    }
    let r = length(q);
    let a = atan2(q.y,q.x);
    let petal = select(.79+.174*cos(5.*a),.76-.11*q.x,style.z>1.5);
    let opacity = 1.-smoothstep(petal-.098,petal,r);
    let pink = mix(vec3f(.736,.143,.302),vec3f(1.1,.878,.899),.64*style.y+.55*r);
    let center = vec3f(1.,.792,.277)*step(.6,sin(a*9.))*(1.-smoothstep(.12,.38,r));
    return vec4f(pink+center,opacity*step(style.w,.19+.82*u.knobs.z));
  }
`
