import { VolumeBox } from 'slop3.js/three/volume-box'
import { Object3D } from 'three'

export function cloudBox(angle: number, height: number) {
  const box = new VolumeBox()
  const cube = new Object3D()
  box.place(cube, 0, 0, 1, height, 3, 1, {
    east: Math.cos(angle), south: Math.sin(angle),
  })
  return { box, cube }
}
