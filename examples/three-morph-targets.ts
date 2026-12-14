import { setMorphWeights, setRelativeMorphs } from 'slop3.js/three/morph-targets'
import { Mesh, PlaneGeometry } from 'three'

export function ribbon() {
  const geometry = new PlaneGeometry(2, 1, 32, 4)
  setRelativeMorphs(geometry, (x, y) => ({
    wave: [0, 0, (.5 - y) * Math.sin(x * Math.PI)],
  }))
  const mesh = new Mesh(geometry)
  setMorphWeights(mesh, { wave: .4 })
  return mesh
}
