import type { Demo } from './context.js'
import type { Icon } from './icons.js'
import catalog from '../agents.json' with { type: 'json' }

export interface Entry {
  id: string
  group: 'Core' | 'Voxel' | 'WebGPU' | 'Three.js'
  title: string
  icon: Icon
  description: string
  load(): Promise<{ default: Demo }>
}

export function recipe({ id }: Entry) {
  return catalog.modules.find(entry => entry.import === 'slop3.js/' + id)!
}

export function runtime(entry: Entry) {
  return recipe(entry).requires.includes('WebGPU device') ? 'WebGPU' : 'CPU'
}

export const demos: Entry[] = [
  {
    id: 'frustum', group: 'Core', title: 'Frustum Culling', icon: 'frustum',
    description: 'See which boxes intersect the camera’s view as it sweeps across the scene.',
    load: () => import('./core/frustum.js'),
  },
  {
    id: 'geometry', group: 'Core', title: 'Geometry', icon: 'geometry',
    description: 'Inspect area-weighted vertex normals and the bounding box of a changing mesh.',
    load: () => import('./core/geometry.js'),
  },
  {
    id: 'lighting/slots', group: 'Core', title: 'Light Slots', icon: 'slots',
    description: 'Watch nearby lights fade in and out as a moving point changes which lights are closest.',
    load: () => import('./core/slots.js'),
  },
  {
    id: 'ranges', group: 'Core', title: 'Range Pool', icon: 'ranges',
    description: 'Release spans of memory and see where the next allocation fits.',
    load: () => import('./core/ranges.js'),
  },
  {
    id: 'voxel/surfaces', group: 'Voxel', title: 'Voxel Surfaces', icon: 'surfaces',
    description: 'Build a voxel landscape from indexed faces and remove hidden surfaces.',
    load: () => import('./voxel/surfaces.js'),
  },
  {
    id: 'voxel/vertices', group: 'Voxel', title: 'Voxel Vertices', icon: 'vertices',
    description: 'Inspect how position, origin, UVs, normal and color fit into a 32-byte vertex.',
    load: () => import('./voxel/vertices.js'),
  },
  {
    id: 'webgpu/batches', group: 'WebGPU', title: 'Mesh Batches', icon: 'layers',
    description: 'Draw visible meshes together with WebGPU vertex pulling.',
    load: () => import('./gpu/webgpu.js'),
  },
  {
    id: 'three/batches', group: 'Three.js', title: 'Indexed Batches', icon: 'batches',
    description: 'Combine translated meshes that share a Three.js material into batched draws.',
    load: () => import('./gpu/batches.js'),
  },
  {
    id: 'three/box-culling', group: 'Three.js', title: 'Box Culling', icon: 'boxes',
    description: 'Orange meshes pass the sphere test but their boxes fall outside the camera rectangle.',
    load: () => import('./core/box-culling.js'),
  },
  {
    id: 'three/native-pass', group: 'Three.js', title: 'Native Pass', icon: 'pass',
    description: 'Draw directly into the WebGPU render pass before Three.js draws its opaque objects.',
    load: () => import('./gpu/native-pass.js'),
  },
  {
    id: 'three/static-draws', group: 'Three.js', title: 'Static Draws', icon: 'reuse',
    description: 'Reuse prepared draws for static meshes that share a node material.',
    load: () => import('./gpu/static-draws.js'),
  },
  {
    id: 'three/uniform-uploads', group: 'Three.js', title: 'Uniform Uploads', icon: 'uploads',
    description: 'Compare individual uniform updates with a single upload per small group.',
    load: () => import('./gpu/uniform-uploads.js'),
  },
  {
    id: 'three/volume-uploads', group: 'Three.js', title: 'Volume Uploads', icon: 'volume',
    description: 'Explore a 3D texture and compare per-slice uploads with one volume write.',
    load: () => import('./gpu/volume-uploads.js'),
  },
]
