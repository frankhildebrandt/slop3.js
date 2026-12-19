/**
 * Fourier transform of real samples. Reuses its tables and output, so a call allocates nothing.
 * `real` and `imaginary` hold the unscaled bins 0 to size / 2 at `bin * sampleRate / size` hertz until the next call.
 */
export class RealFft {
  readonly real: Float64Array
  readonly imaginary: Float64Array
  private readonly order: Uint32Array
  private readonly cos: Float64Array
  private readonly sin: Float64Array

  constructor(readonly size: number) {
    if (size < 2 || !Number.isInteger(Math.log2(size))) throw new RangeError('Expected a power of two of at least 2.')
    const half = size / 2
    this.real = new Float64Array(half + 1)
    this.imaginary = new Float64Array(half + 1)
    this.order = bitReversal(half)
    this.cos = Float64Array.from({ length: half }, (_, i) => Math.cos(2 * Math.PI * i / size))
    this.sin = Float64Array.from({ length: half }, (_, i) => -Math.sin(2 * Math.PI * i / size))
  }

  /** Transform exactly `size` samples. Apply a window beforehand if the signal does not repeat. */
  transform(samples: Float32Array) {
    if (samples.length !== this.size) throw new RangeError('Expected as many samples as the transform size.')
    this.pack(samples)
    this.combine()
    this.unpack()
  }

  magnitude(bin: number) {
    const x = this.real[bin], y = this.imaginary[bin]
    return Math.sqrt(x * x + y * y)
  }

  /** Read even samples as real and odd samples as imaginary parts of a half-length signal, in bit-reversed order. */
  private pack(samples: Float32Array) {
    const { real, imaginary, order } = this
    for (let i = 0; i < order.length; i++) {
      real[i] = samples[order[i] * 2]
      imaginary[i] = samples[order[i] * 2 + 1]
    }
  }

  /** Merge pairs of spectra until one half-length complex spectrum remains. */
  private combine() {
    const { real, imaginary, cos, sin, size } = this, count = size / 2
    for (let half = 1; half < count; half *= 2) {
      const stride = count / half
      for (let offset = 0; offset < half; offset++) {
        const c = cos[offset * stride], s = sin[offset * stride]
        for (let even = offset; even < count; even += half * 2) {
          const odd = even + half
          const x = real[odd] * c - imaginary[odd] * s, y = real[odd] * s + imaginary[odd] * c
          real[odd] = real[even] - x
          imaginary[odd] = imaginary[even] - y
          real[even] += x
          imaginary[even] += y
        }
      }
    }
  }

  /** Separate the spectra of the even and odd samples by symmetry, then merge them into the full-length bins. */
  private unpack() {
    const { real, imaginary, cos, sin, size } = this, half = size / 2
    const sum = real[0] + imaginary[0], difference = real[0] - imaginary[0]
    real[0] = sum
    real[half] = difference
    imaginary[0] = imaginary[half] = 0
    for (let low = 1, high = half - 1; low <= high; low++, high--) {
      const evenX = (real[low] + real[high]) / 2, evenY = (imaginary[low] - imaginary[high]) / 2
      const oddX = (imaginary[low] + imaginary[high]) / 2, oddY = (real[high] - real[low]) / 2
      const x = oddX * cos[low] - oddY * sin[low], y = oddX * sin[low] + oddY * cos[low]
      real[low] = evenX + x
      imaginary[low] = evenY + y
      real[high] = evenX - x
      imaginary[high] = y - evenY
    }
  }
}

function bitReversal(count: number) {
  const order = new Uint32Array(count)
  for (let i = 1; i < count; i++) order[i] = order[i >> 1] >> 1 | (i & 1 ? count >> 1 : 0)
  return order
}
