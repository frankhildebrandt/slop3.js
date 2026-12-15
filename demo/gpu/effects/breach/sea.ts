import { seaState } from 'slop3.js/animation/sea-state'
import { liquidSurface } from 'slop3.js/voxel/submersion'
import { BorderStrips } from 'slop3.js/terrain/border-strips'
import { oceanPlane } from 'slop3.js/three/ocean-plane'
import type { Inputs } from '../stage.js'

/** Tessellate the breach at high resolution and fill the surrounding four bands with a coarser grid. */
export function ocean<R>(stage: Inputs<R>) {
  const planes: number[] = []
  const strips = new BorderStrips(6)
  strips.fit([{ x: -3, z: -3 }], corner => corner)
  function patch(x: number, z: number, width: number, depth: number, cells: number) {
    const plane = oceanPlane(cells, cells > 24 ? 3 : 8)
    const { position, waterDepth, waterSwell } = plane.attributes
    for (const i of plane.index!.array) {
      planes.push(x+width*position.getX(i),z+depth*position.getZ(i),waterDepth.getX(i),waterSwell.getX(i))
    }
    plane.dispose()
  }
  patch(0,0,6,6,84)
  for (const strip of strips.layout(0,0,10)) {
    if (strip) patch(strip.x,strip.z,strip.width,strip.depth,24)
  }
  stage.prepare = (values, seconds) => {
    const sea = seaState({ east: 1, south: .4, wind: values[9], rain: .28, storms: 0 }, seconds, .21)
    const tide = 2.5 + sea.swell*Math.sin(sea.phase[0])
    const surface = liquidSurface([0,0,0], (_, y) => Number(y <= Math.floor(tide)), 4,
      id => id === 1, () => tide % 1)
    values.set([sea.phase[0], sea.phase[1], sea.swell, surface-2.5], 12)
  }
  return planes
}
