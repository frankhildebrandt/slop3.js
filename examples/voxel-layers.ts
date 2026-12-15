import { visibleLayers } from 'slop3.js/voxel/layers'

export function cavern(tunnel: number, depth: number) {
  const data = new Uint16Array(4 ** 3).fill(1)
  const floor = new Int16Array(16).fill(-depth)
  return visibleLayers(4, -48, new Uint8Array([0, 1]), { data, floor, sections: new Map([[-tunnel, 1]]) }, [data])
}
