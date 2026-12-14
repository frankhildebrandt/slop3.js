/** Six faces of a studio probe. Each smaller mip widens the soft boxes. */
export function studio(device: GPUDevice) {
  const texture = device.createTexture({
    size: [64, 64, 6], format: 'rgba8unorm', mipLevelCount: 7,
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  })
  for (let level = 0; level <= 6; level++) {
    const size = 64 >> level
    const pixels = new Uint8ClampedArray(size * size * 6 * 4)
    for (let i = 0; i < pixels.length / 4; i++) {
      const u = (i % size + .5) / size * 2 - 1
      const v = (Math.floor(i / size) % size + .5) / size * 2 - 1
      const face = Math.floor(i / (size * size))
      const [x,y,z] = [[1,-v,-u], [-1,-v,u], [u,1,v], [u,-1,-v], [u,-v,1], [-u,-v,-1]][face]
      const k = 1 / Math.hypot(x,y,z)
      const spread = .011 + level * level * .003
      const panel = Math.exp(-((x*k+.54) ** 2 + (y*k-.61) ** 2 * .37 + (z*k-.58) ** 2) / spread)
      const rim = Math.exp(-((x*k-.88) ** 2 + (z*k+.21) ** 2) / spread)
      const overhead = Math.exp(-((y*k-.95) ** 2 + (z*k+.24) ** 2) / spread)
      const white = (panel + .34 * overhead) * 535 / (1 + level * .71)
      const amber = rim * 314 / (1 + level * .61)
      pixels.set([4 + white + amber, 5 + white + .46 * amber, 11 + white + .12 * amber], i * 4)
    }
    device.queue.writeTexture({ texture, mipLevel: level }, pixels,
      { bytesPerRow: size * 4, rowsPerImage: size }, [size, size, 6])
  }
  return texture
}
