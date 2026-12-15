import { MistFloor } from 'slop3.js/terrain/mist-floor'
import { SkyCache } from 'slop3.js/lighting/sky-cache'
import { meshLight } from 'slop3.js/lighting/mesh'
import { skylineLayers } from 'slop3.js/voxel/skyline'

const width = 128, rows = 8
const ground = (x: number, z: number) => Math.round(3 + Math.sin(x*.51 + z) + Math.cos(x*.163 - z))
const crown = (x: number, z: number) => {
  const wave = Math.sin(x*67.12 + z*21.35) * 345.9
  return wave - Math.floor(wave) > .22 ? 11 + Math.round(7 * Math.sin(x * 1.67 + z * 41.) + 8) : 0
}

const world = {
  contains: () => true,
  voxelAt(x: number, y: number, z: number) {
    if (y < ground(x,z)) return 1
    return y === crown(x,z) - 1 ? 2 : 0
  },
}

/** Pack floor, insect habitat, vertex light and the highest visible canopy layer per forest cell. */
export function woodland() {
  const floor = new MistFloor(width, {
    minY: 0, maxY: 32, scan: 32, ground: (_, x,z) => ground(x,z),
    canopy: id => id === 2, solid: id => id === 1, liquid: () => false,
  })
  const sky = new SkyCache({
    size: width, border: 2, profile: crown, direct: (roof,y) => roof <= y ? .96 : 0,
    diffuse: (profile,x,y,z) => profile(x-1,z) <= y || profile(x+1,z) <= y ? .52 : .17,
  })
  const texels = floor.data
  const layers = Array.from({ length: 16 }, (_, i) => i)
  const silhouette = new Uint16Array(32 * 4)
  const normals = [0,1,0, 0,1,0, 0,1,0], indices = [0,1,2]
  for (let z = 0; z < rows; z++) for (let x = 0; x < width; x++) {
    const i = x + width * z, y = ground(x,z), roof = crown(x,z)
    floor.write(i,world,x,z,roof || y,true)
    const positions = [x,y,z, x+1,y,z, x,y,z+1]
    const light = meshLight({ positions, normals, indices }, 0, sky)
    silhouette.fill(1,0,roof*4).fill(0,roof*4)
    const { depth } = skylineLayers(2, 0, silhouette, [], layers, -4, 0)
    texels[4*i] /= 5
    texels[4*i+2] = light[0] / 255
    texels[4*i+3] = depth.length / 12
  }
  return { texels, width, rows }
}
