import { selectLights } from 'slop3.js/lighting/budget'

type Lamp = { cell: readonly [number, number, number] }

export function nearest<T extends Lamp>(lights: readonly T[], x: number, z: number,
  slots: number, spacing: number) {
  const distance = ({ cell }: T) => (cell[0] - x) ** 2 + (cell[2] - z) ** 2
  const ranked = [...lights].sort((a, b) => distance(a) - distance(b))
  return selectLights(ranked, slots, { spacing })
}
