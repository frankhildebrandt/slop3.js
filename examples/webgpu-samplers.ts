import { LinearSamplers } from 'slop3.js/webgpu/samplers'

export function filters(device: GPUDevice, anisotropy: number) {
  const samplers = new LinearSamplers(device)
  const face = samplers.get({ anisotropy })
  const detail = samplers.get({ anisotropy, repeat: true })
  const shadow = samplers.get({ compare: 'less-equal' })
  return { face, detail, shadow, reused: face === samplers.get({ anisotropy }) }
}
