export interface LinearFilter {
  anisotropy?: number
  repeat?: boolean
  compare?: GPUCompareFunction
}

/** Reuse clamp, repeat and depth comparison samplers within one device. */
export class LinearSamplers {
  private readonly cache = new Map<string, GPUSampler>()

  constructor(private readonly device: Pick<GPUDevice, 'createSampler'>) {}

  get({ anisotropy = 1, repeat = false, compare }: LinearFilter = {}) {
    if (!Number.isInteger(anisotropy) || anisotropy < 1 || anisotropy > 16) {
      throw new RangeError('Expected anisotropy from 1 to 16.')
    }
    const key = [anisotropy, repeat, compare].join('/')
    let sampler = this.cache.get(key)
    if (!sampler) {
      const mode = repeat ? 'repeat' : 'clamp-to-edge'
      sampler = this.device.createSampler({
        minFilter: 'linear', magFilter: 'linear', mipmapFilter: 'linear', maxAnisotropy: anisotropy,
        addressModeU: mode, addressModeV: mode, compare,
      })
      this.cache.set(key, sampler)
    }
    return sampler
  }

  clear() { this.cache.clear() }
}
