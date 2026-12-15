import { PointSprites } from 'slop3.js/three/point-sprites'
import { BufferGeometry, Float32BufferAttribute } from 'three'

export function starPoints(count: number) {
  const stars = new BufferGeometry()
  const xyz = new Float32BufferAttribute(new Float32Array(90), 3)
  stars.setAttribute('position', xyz)
  const sprites = new PointSprites(stars)
  for (let i = 0; i < 30; i++) {
    xyz.setXYZ(i, Math.cos(i * 2.4) * i, Math.sin(i * 2.4) * i, 0)
  }
  xyz.needsUpdate = true
  stars.setDrawRange(0, count)
  return { stars, sprites }
}
