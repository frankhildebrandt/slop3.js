import { TerrainRayShadows, type HeightUniforms } from 'slop3.js/three/height-shadows'
import { Vector3, type MeshLambertMaterial } from 'three'

export function cast(map: HeightUniforms, material: MeshLambertMaterial, slope: number) {
  const rays = new TerrainRayShadows(map, -32)
  rays.apply(material)
  rays.setPeak(80)
  rays.configure(true)
  rays.update(new Vector3(1, slope, 0).normalize(), .8)
  return rays
}
