/** Parallel arrays of local XYZ positions, signed XYZ normals, RGB bytes, UV pairs and optional sky exposure. */
export interface VoxelSurface {
  readonly positions: Float32Array
  readonly normals: Int8Array
  readonly colors: Uint8Array
  readonly uv: Float32Array
  readonly skylight?: Uint8Array
}

/** A storage-buffer record occupies two 16-byte blocks. Signed components use their low bits. */
function vertexLayout(sectionSize: number) {
  return /* wgsl */ `
  struct Vertex {
    position: vec3f,
    origin: i32,
    uv: vec2f,
    normal: i32,
    color: u32,
  }

  fn origin(v: Vertex) -> vec3f {
    return vec3f(vec3i(extractBits(v.origin, 0u, 10u), extractBits(v.origin, 10u, 10u),
      extractBits(v.origin, 20u, 10u))) * ${sectionSize}.0;
  }

  fn normal(v: Vertex) -> vec3f {
    return vec3f(vec3i(extractBits(v.normal, 0u, 8u), extractBits(v.normal, 8u, 8u),
      extractBits(v.normal, 16u, 8u)));
  }
`
}

/** Pair the packed CPU vertex format with its matching WGSL storage-buffer declaration. */
export class VoxelVertices {
  readonly byteStride = 32

  /** Prepend to WGSL using array<Vertex>. Recover world position with origin(v) + v.position,
   * signed XYZ components with normal(v) and linear RGB plus sky exposure with unpack4x8unorm(v.color).
   */
  readonly wgsl: string

  /** Choose a positive integer section size in world units, exactly representable by the shader. */
  constructor(private readonly sectionSize: number) {
    if (!Number.isSafeInteger(sectionSize) || sectionSize <= 0 || Math.fround(sectionSize) !== sectionSize) {
      throw new RangeError('Section size must be a positive integer representable as f32.')
    }
    this.wgsl = vertexLayout(sectionSize)
  }

  private coordinate(value: number) {
    const section = value / this.sectionSize
    if (!Number.isSafeInteger(value) || !Number.isInteger(section) || section < -512 || section > 511) {
      throw new RangeError('Section origin must be aligned to the section size and fit signed 10-bit coordinates.')
    }
    return section & 1023
  }

  /**
   * Pack a single section at the world-space origin (x, y, z). Each axis spans −512 to 511 sections.
   * Each record stores XYZ float32, signed 10-bit XYZ origin, UV float32, signed 8-bit XYZ normal
   * and four unsigned bytes (red, green, blue, skylight). Missing skylight defaults to 255.
   * The returned words own their buffer and can be passed directly to GPUQueue.writeBuffer.
   */
  pack(surface: VoxelSurface, x: number, y: number, z: number): Uint32Array<ArrayBuffer> {
    const { positions, normals, uv, colors, skylight } = surface
    const origin = this.coordinate(x) | this.coordinate(y) << 10 | this.coordinate(z) << 20
    const count = positions.length / 3
    if (!Number.isInteger(count) || count === 0) throw new RangeError('Expected one or more XYZ positions.')
    if (normals.length !== positions.length) throw new RangeError('Expected one XYZ normal per vertex.')
    if (colors.length !== positions.length) throw new RangeError('Expected one RGB color per vertex.')
    if (uv.length !== count * 2) throw new RangeError('Expected one UV pair per vertex.')
    if (skylight && skylight.length !== count) throw new RangeError('Expected one skylight byte per vertex.')

    const words = new Uint32Array(count * (this.byteStride / 4))
    const floats = new Float32Array(words.buffer)
    for (let i = 0, p = 0, w = 0; i < count; i++, p += 3, w += 8) {
      floats[w] = positions[p]
      floats[w + 1] = positions[p + 1]
      floats[w + 2] = positions[p + 2]
      words[w + 3] = origin
      floats[w + 4] = uv[i * 2]
      floats[w + 5] = uv[i * 2 + 1]
      words[w + 6] = (normals[p] & 255) | (normals[p + 1] & 255) << 8 | (normals[p + 2] & 255) << 16
      words[w + 7] = colors[p] | colors[p + 1] << 8 | colors[p + 2] << 16 | (skylight?.[i] ?? 255) << 24
    }
    return words
  }
}
