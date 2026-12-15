import { VoxelPacker } from 'slop3.js/voxel/packing'

export function strata(width: number, layers: number) {
  const codec = new VoxelPacker()
  const data = Uint16Array.from({ length: width * 12 }, (_, i) => 1 + Math.floor(i / layers) % 4)
  const snapshot = codec.pack(data)
  return { cells: codec.unpack(snapshot), bytes: snapshot.data.byteLength }
}
