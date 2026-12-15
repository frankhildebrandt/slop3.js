export const wings = /* wgsl */ `
  struct Lights { slots: array<vec4f,14> }
  @group(0) @binding(2) var<uniform> swarm: Lights;

  @vertex fn mesh(@builtin(vertex_index) i: u32,@builtin(instance_index) id: u32) -> Surface {
    let p = corner(2u*i);
    let face = corner(2u*i+1u);
    let source = swarm.slots[id*2u].xyz;
    let hue = swarm.slots[id*2u+1u].rgb;
    let angle = .2*u.look.x+.37*(u.travel-.5)-.143;
    let scale = .226*min(1.,1.21*u.size.x/u.size.y);
    let flap = face.w*(.633+.643*sin(u.time*7.6+source.z*2.73));
    let q = yaw(p.xyz,flap)*(.51+.82*u.knobs.z);
    let wing = roll(q,source.x*.47+.11*cos(u.time*4.));
    let pos = tilt(yaw(source+wing,angle),.125+.085*u.look.y);
    return Surface(clip(pos.xy*scale-vec2f(0.,.025),pos.z),p,hue,vec4f(pos,face.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let p = vec2f(abs(v.local.x),v.local.y);
    let r = length(p-vec2f(.146,.084));
    let veins = .174*abs(sin(17.*atan2(p.y+.057,.015+p.x)));
    let c = v.normal;
    let base = mix(.59*c,c+.31,smoothstep(.0,.202,p.x));
    let eye = 1.-smoothstep(.016,.024,r);
    var col = base*rgb(v.local.w)*1.48+veins;
    col = mix(col,vec3f(.201,.154,.297),eye);
    col += .82*exp(-137.*abs(r-.033));
    return finish(col,v.clip.xy);
  }
`
