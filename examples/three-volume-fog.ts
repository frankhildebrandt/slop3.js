import { VolumetricFog } from 'slop3.js/three/volume-fog'
import { DirectionalLight, Vector3 } from 'three'

export function shafts(steps: number) {
  const fog = new VolumetricFog()
  fog.update(steps, .9)
  fog.light(new DirectionalLight(0xffcc88), new Vector3(1, 1, 0).normalize(), .8)
  return fog
}
