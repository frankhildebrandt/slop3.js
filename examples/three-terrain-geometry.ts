import { TerrainGeometry, terrainLayout } from 'slop3.js/three/terrain-geometry'
import { GeometryViews } from 'slop3.js/three/geometry-views'
import { cubeFaces, SurfaceBuffer } from 'slop3.js/voxel/surfaces'

export function litTile(light: number) {
  const buffer = new SurfaceBuffer(cubeFaces)
  buffer.face([0,0,0], cubeFaces[4].vertices, [0,1,0], 0)
  const source = new TerrainGeometry({ ...buffer.pack()!, skylight: new Uint8Array(4).fill(light) })
  const views = new GeometryViews(terrainLayout)
  const value = views.get(source).getAttribute('skylight').getX(0)
  source.dispose()
  views.dispose()
  return value
}
