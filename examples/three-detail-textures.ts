import { woodFinish } from 'slop3.js/materials/finishes'
import { detailTextures } from 'slop3.js/three/detail-textures'
import { MeshStandardMaterial, Vector2 } from 'three'

export function timber() {
  const tile = woodFinish()
  const { map, normalMap } = detailTextures(tile)
  const material = new MeshStandardMaterial({
    color: 0xc08453, map, normalMap, roughness: tile.roughness,
    normalScale: new Vector2(tile.normalScale, tile.normalScale),
  })
  return { material, dispose() { material.dispose(); map.dispose(); normalMap.dispose() } }
}
