import { mosaic } from '../../../../examples/webgpu-atlas-tiles.js'
import { grain } from '../../../../examples/webgpu-surface-detail.js'

/** Intersect the paving, side windows, transverse arches and the round podium in view order. */
export const hall = [...mosaic, ...grain, /* wgsl */ `
  @group(0) @binding(1) var tiles: texture_2d<f32>;
  @group(0) @binding(2) var palette: texture_2d<f32>;
  @group(0) @binding(3) var detail: texture_2d<f32>;
  @group(0) @binding(4) var linear: sampler;

  fn arch(p: vec2f) -> f32 {
    return length(vec2f(p.x,max(p.y-2.7,0.))) - 1.36;
  }

  fn arcade(p: vec2f) -> f32 {
    return arch(vec2f(fract(p.x/3.64+.5)*3.64-1.82,p.y));
  }

  fn daylight(p: vec3f) -> f32 {
    let hit = p + (p.x + 3.6) * vec3f(-1.,.71,.53);
    return 1. - smoothstep(-.045,.011,arcade(hit.zy));
  }

  fn bay(rd: vec3f) -> vec3f {
    let v = normalize(rd);
    let a = atan2(v.z,abs(v.x)+.01);
    let dome = mix(vec3f(1.32,1.14,.8),vec3f(.074,.49,.86),smoothstep(-.08,.38,v.y));
    let ridge = .043 + .04*sin(a*13.) + .028*sin(a*27.+.45*sin(a*63.));
    let hills = mix(vec3f(.043,.161,.206),vec3f(.3,.47,.55),.54+.21*sin(a*51.+v.y*19.));
    let sky = mix(dome,hills,1.-smoothstep(ridge-.002,ridge+.002,v.y));
    let wave = 5.8 / min(-.011,v.y);
    let ripple = sin(wave + 2.*sin(a*35.+wave*.17+u.time) + sin(a*81.-u.time*.82));
    let sea = mix(vec3f(.038,.47,.53),vec3f(.012,.22,.39),smoothstep(-.4,0.,v.y))
      * (1. + .13*ripple*smoothstep(.055,.21,-v.y));
    return mix(sea, sky, smoothstep(-.012,-.007,v.y));
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> Surface {
    let cam = gallery();
    let eye = cam[3].xyz;
    let rd = (cam * vec4f(viewRay(frag.xy / u.size),0.)).xyz;
    var t = 99.;
    var n = vec3f(0.);
    var edge = 0.;
    var podium = false;
    let y = select(5.95,0.,rd.y < 0.);
    let floorT = (y-eye.y)/rd.y;
    if(floorT > 0. && floorT < t) {
      t = floorT;
      n = vec3f(0.,-sign(rd.y),0.);
    }
    let sideT = (sign(rd.x)*3.6-eye.x)/rd.x;
    let side = eye + rd*sideT;
    let rim = arcade(side.zy);
    if(sideT>0. && sideT<t) {
      let outer = (sign(rd.x)*3.98-eye.x)/rd.x;
      let jamb = arcade((eye + rd*outer).zy);
      if(rim>0. || jamb>0.) {
        t=sideT;
        n=vec3f(-sign(rd.x),0.,0.);
        edge=select(-.1,rim,rim>0.);
      } else {
        t=99.;
        n=vec3f(0.);
      }
    }

    for(var i=0;i<6;i++) {
      let d = (-4.5 - f32(i)*3.64 - eye.z) / rd.z;
      let face = eye + rd*d;
      let trim = arch(vec2f(face.x*.63, face.y-.6)) * 1.4;
      if(trim>0. && d<t && abs(face.x)<3.6 && face.y<6.) {
        t=d;
        edge=trim;
        n=vec3f(0.,0.,1.);
      }
    }
    let local = eye.xz - vec2f(0.,-1.45);
    let base = dot(local,rd.xz);
    let disc = base*base - dot(rd.xz,rd.xz)*(dot(local,local)-1.38);
    if(disc>0.) {
      let d = (-base-sqrt(disc))/dot(rd.xz,rd.xz);
      let cap = (.71-eye.y)/rd.y;
      let front = eye.y + d*rd.y;
      if(d<t && front>0. && front<.71) {
        t=d;
        n=normalize(vec3f(local + rd.xz*t,0.).xzy);
        podium=true;
      } else if(cap>0. && cap<t && length(local+rd.xz*cap)<1.1747) {
        t=cap;
        n=vec3f(0.,1.,0.);
        podium=true;
      }
    }

    let p = eye + rd*t;
    let vertical = n.y == 0.;
    let st = select(p.xz,vec2f(select(p.x,p.z,n.x!=0.),p.y),vertical);
    let uv = st * .84;
    let slot = abs(floor(uv.x) + floor(uv.y)) % 2. + select(0.,2.,n.y>0.);
    let tiling = mosaicTile(uv, slot, u.knobs.x, tiles, linear, palette);
    let grain = plaster(st*.84,detail,linear);
    let plasterColor = vec3f(.86,.45,.228) * (1. + grain.r * u.knobs.y*2.5);
    let rough = (grain.y*.6 + grain.z) * u.knobs.y*1.25;
    let trim = edge>.0 && edge<.29;
    let tile = (vertical && p.y<1.18) || (n.y>0. && abs(p.x)<2.38) || trim;
    var rgb = select(plasterColor,tiling*tiling,tile);
    if((edge>.0 && abs(edge-.32)<.029) || (vertical && abs(p.y-1.21)<.06)) { rgb=vec3f(.18,.071,.028); }
    if(podium) {
      let gilded = abs(p.y-.58)<.028 || p.y<.08;
      rgb = select(vec3f(.042,.064,.114), vec3f(1.25,.59,.13), gilded);
    }

    let shade = dot(n,normalize(vec3f(-1.,.71,.53)));
    let sun = daylight(p)*max(.0,shade + rough);
    let indirect = max(.035,.171-.017*abs(p.x)+.105*n.y+rough*.164);
    let ground = length(p.xz-vec2f(0.,-1.45));
    let ao = select(.36 + .64*smoothstep(0.,.61,p.y),smoothstep(.84,2.,ground),!vertical);
    let ambient = vec3f(.65,.75,.98)*indirect*select(ao,1.,podium);
    var color = rgb * (ambient + vec3f(3.6,2.74,1.95)*sun);
    color += vec3f(.78,.42,.18) * (1.-exp(-.019*t));
    if (edge < 0.) { color = vec3f(.21,.098,.057); }
    if (t>=98.) { color = bay(rd); }
    return Surface(vec4f(color,1.),depthOf(t));
  }
`].join('\n')
