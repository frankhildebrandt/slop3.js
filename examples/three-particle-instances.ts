import { ParticleInstances } from 'slop3.js/three/particle-instances'
import { Color, type InstancedMesh } from 'three'

export function confetti(mesh: InstancedMesh, spin = 4) {
  const writer = new ParticleInstances(mesh, { shrinkRate: 2 })
  return (age: number) => writer.update(
    Array.from({ length: mesh.instanceMatrix.count }, (_, i) => ({
      position: [190 * age * Math.cos(i * 2.4), 128 * age * Math.sin(i * 2.4), 18 * i],
      axis: [spin * .3, spin * Math.sin(i), spin + i],
      age, lifetime: 1.4, size: 32, color: new Color().setHSL(i / 18, .86, .63),
    })),
  )
}
