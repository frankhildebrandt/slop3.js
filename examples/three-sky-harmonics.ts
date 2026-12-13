import { projectCubeFaces } from 'slop3.js/three/sky-harmonics'
import type { LightProbe, WebGLCubeRenderTarget, WebGLRenderer } from 'three'

/** Capture a linear RGBA half-float cube first. Keep it unchanged until all six faces have been read. */
export async function updateSkyProbe(renderer: WebGLRenderer, cube: WebGLCubeRenderTarget, probe: LightProbe) {
  const size = cube.width
  const faces = Array.from({ length: 6 }, () => new Uint16Array(size * size * 4))
  for (const [face, pixels] of faces.entries()) {
    await renderer.readRenderTargetPixelsAsync(cube, 0, 0, size, size, pixels, face)
  }
  projectCubeFaces(faces, size, probe.sh)
}
