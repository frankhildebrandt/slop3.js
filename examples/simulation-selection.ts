import { VariationPicker } from 'slop3.js/simulation/selection'

export function sequence(variants: number, roll: number) {
  const picker = new VariationPicker<string>(() => roll)
  const choices = Array.from({ length: variants }, (_, index) => index)
  return Array.from({ length: 16 }, () => picker.pick('tap', choices))
}
