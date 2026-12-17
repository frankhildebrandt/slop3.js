import { SkyProbe } from 'slop3.js/three/sky-probe'
import { MeshBasicNodeMaterial, SphereGeometry, type Camera, type Material, type Node, type WebGPURenderer } from 'three/webgpu'
import { color, normalWorld, vec3 } from 'three/tsl'

/** Share one capture across finishes. Supply an inward-facing sky material and update before drawing the view. */
export function skyFinish(hdr = true) {
  const dome = new SphereGeometry(40, 40, 24)
  const probe = new SkyProbe(dome, { hdr, size: 64, interval: .25 })
  return {
    finish(roughness: Node<'float'>) {
      const material = new MeshBasicNodeMaterial()
      material.colorNode = vec3(color(0x12214e)).add(probe.reflection(normalWorld, roughness).mul(12))
      return material
    },
    /** Recapture a manual sky edit immediately, even when the clock is paused. */
    invalidate() {
      probe.enabled = false
      probe.enabled = true
    },
    update: (renderer: WebGPURenderer, sky: Material, view: Camera, seconds: number) =>
      probe.update(renderer, sky, view, seconds),
    dispose() { probe.dispose(); dome.dispose() },
  }
}
