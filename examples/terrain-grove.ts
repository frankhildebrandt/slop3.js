import { groveBatches } from 'slop3.js/terrain/grove'

interface Site { x: number, z: number, species: string, height: number }

export function cluster(sites: Site[], regionSize: number) {
  return groveBatches(sites, { minX: 0, minZ: 0, regionSize },
    site => site.species,
    site => [site.x, 0, site.z, site.height, 1, .9, 0, 0])
}
