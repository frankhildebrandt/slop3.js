import { GeometryViews } from 'slop3.js/three/geometry-views'
import type { BufferGeometry } from 'three'

/** Keep the source for WebGL. Select four attributes on tagged surfaces and use the default layout elsewhere. */
export function meshViews(surfaces: ReadonlySet<BufferGeometry>) {
  const views = new GeometryViews(source => surfaces.has(source)
    ? { share: ['position', 'uv'], interleave: ['normal', 'color'] }
    : undefined)
  return {
    webgpu: (source: BufferGeometry) => views.get(source),
    dispose: () => views.dispose(),
  }
}
