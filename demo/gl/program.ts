import { fullscreen } from '../../examples/webgl-program.js'
import { context } from './context.js'
import type { DemoContext } from '../context.js'

export const fullBleed = true

const vertex = `#version 300 es
void main() {
  gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
}`

const fragment = `#version 300 es
precision highp float;
layout(std140) uniform Frame { vec4 params; };
out vec4 color;
void main() {
  vec2 p = (gl_FragCoord.xy - .5*params.xy) / params.y;
  float t = params.z;
  vec2 a = vec2(.27*cos(t), .21*sin(t));
  float wave = sin(params.w*length(p-a) - t*4.) + cos(params.w*length(p+a) + t*2.);
  vec3 ink = mix(vec3(.04,.09,.31),vec3(.28,.42,1.),smoothstep(-1.8,.6,wave));
  color = vec4(mix(ink,vec3(.66,1.,.97),smoothstep(.7,1.98,wave)),1.);
}`

export default function program(demo: DemoContext) {
  const { frame, slider, onDispose } = demo
  const gl = context(demo)
  const view = fullscreen(gl, { vertex, fragment, blocks: { Frame: 0 } })
  const pitch = slider('Frequency', 10, 120, 57)
  const phase = slider('Phase', 0, 360, 30)
  let time = 0
  frame(dt => view.draw((time += dt * .52) + phase() * Math.PI / 180, pitch()))
  onDispose(view.dispose)
}
