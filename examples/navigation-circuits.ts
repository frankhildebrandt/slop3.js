import { measureCircuit, railWindows, railGap } from 'slop3.js/navigation/circuits'

export function spacing(x: number, z: number) {
  const loop = measureCircuit([[0, 0], [12, 0], [12, 8], [0, 8], [0, 0]])
  const a = railWindows([loop], [x, 0, x + 1, 0])
  const b = railWindows([loop], [0, z, 0, z + 1])
  return { gap: railGap(a, b), a, b }
}
