import { skinGeometry } from 'slop3.js/three/skin-geometry'
import { PlaneGeometry } from 'three'

export function ribbon(softness = .6) {
  const source = new PlaneGeometry(.6, 2, 6, 36)
  const { position, uv } = source.attributes
  const skinIndices: number[] = [], skinWeights: number[] = []
  for (let i = 0; i < position.count; i++) {
    const t = Math.max(0, Math.min(1, .5 + position.getY(i) / softness))
    skinIndices.push(0, 1, 0, 0)
    skinWeights.push(1 - t, t, 0, 0)
  }
  const geometry = skinGeometry({
    positions: position.array, uvs: uv.array, indices: source.index!.array,
    skinIndices, skinWeights,
  })
  source.dispose()
  return geometry
}
