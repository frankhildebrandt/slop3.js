import { volumeFogShader, materialVolumeSun, standaloneVolumeSun } from 'slop3.js/webgl/volume-fog'

export function fog(grid: number, material: boolean) {
  return volumeFogShader(grid, 32, 0, 240) + (material ? materialVolumeSun : standaloneVolumeSun)
}
