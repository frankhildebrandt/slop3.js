import { DirectionalShadows } from 'slop3.js/three/directional-shadows'
import { MeshStandardNodeMaterial, type DirectionalLight, type Scene, type WebGPURenderer } from 'three/webgpu'
import { color, mix } from 'three/tsl'

/** Put the receiver on a floor and enable castShadow on the meshes above it. Leave renderer.shadowMap disabled. */
export function shadowFloor(light: DirectionalLight) {
  light.castShadow = true
  light.shadow.mapSize.set(1024, 1024)
  light.shadow.normalBias = .012
  light.shadow.bias = -.0002
  const shadows = new DirectionalShadows(light)
  const receiver = new MeshStandardNodeMaterial()
  receiver.colorNode = color(0xbad8fc).mul(mix(.38, 1, shadows.visibility))
  return {
    receiver,
    update: (renderer: WebGPURenderer, scene: Scene, changed = true) => shadows.render(renderer, scene, changed),
    dispose() { shadows.dispose(); receiver.dispose() },
  }
}
