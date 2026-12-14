import { RenderPipelines, type PipelineTarget } from 'slop3.js/webgpu/render-pipelines'

export function tileShader() {
  return /* wgsl */ `
    override warm: f32;
    struct Out { @builtin(position) p: vec4f, @location(0) light: f32 }
    @vertex fn vs(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Out {
      let points = array(vec2f(0,.29), vec2f(-.16,.62), vec2f(0,.94),
                         vec2f(0,.29), vec2f(.16,.62), vec2f(0,.94));
      let a = f32(id) * 6.2831853 / 12.;
      let p = mat2x2f(cos(a),sin(a),-sin(a),cos(a)) * points[i];
      return Out(vec4f(p,0,1), points[i].y * select(1., .55, i < 3u));
    }
    @fragment fn fs(v: Out) -> @location(0) vec4f {
      let dark = mix(vec3f(.15,.20,.77), vec3f(.77,.12,.34), warm);
      let light = mix(vec3f(.19,1.,.93), vec3f(1.,.86,.29), warm);
      return vec4f(mix(dark,light,v.light),1.);
    }
  `
}

/** Draw a ring of faceted tiles. The caller supplies a square viewport and owns the color attachment. */
export function tiles(device: GPUDevice) {
  const module = device.createShaderModule({ code: tileShader() })
  const cache = new RenderPipelines(device, (variant: 'cool' | 'warm') => ({
    label: variant, layout: 'auto',
    vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'fs', constants: { warm: Number(variant === 'warm') } },
  }))
  return {
    draw(pass: GPURenderPassEncoder, target: PipelineTarget, warm: boolean) {
      const pipeline = cache.get(warm ? 'warm' : 'cool', target)
      pass.setPipeline(pipeline)
      pass.draw(6, 12)
      return pipeline
    },
    clear: () => cache.clear(),
  }
}
