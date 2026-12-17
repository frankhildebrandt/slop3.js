import { ThermalField } from 'slop3.js/physics/thermals'

export function updraft(east: number, height: number) {
  const field = new ThermalField(123, -10, 500, () => ({ height: 0, water: -5, heat: 1 }))
  return Array.from({ length: 64 }, (_, i) =>
    field.lift([i * 4 - 40, height, 37], 0, { east, south: 0 }, 1))
}
