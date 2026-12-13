import { icon, type Icon } from '../../icons.js'
import { rangeField } from '../../range-field.js'

export function action(label: string, symbol: Icon, run: () => void, disabled = false) {
  const button = document.createElement('button')
  button.title = label
  button.setAttribute('aria-label', label)
  button.innerHTML = icon(symbol)
  button.disabled = disabled
  button.onclick = run
  return button
}

export function select<K extends string>(title: string, labels: Record<K, string>, change: (key: K) => void) {
  const input = document.createElement('select')
  input.setAttribute('aria-label', title)
  for (const key in labels) input.add(new Option(labels[key], key))
  input.onchange = () => change(input.value as K)
  return input
}

export function field(title: string, input: HTMLElement) {
  const label = document.createElement('label')
  label.append(title, input)
  return label
}

export function choice<K extends string>(label: string, labels: Record<K, string>, value: K, set: (key: K) => void) {
  const input = select(label, labels, set)
  input.value = value
  return field(label, input)
}

export function angle(label: string, radians: number, set: (value: number) => void) {
  return slider(label + ' (°)', Math.round(radians * 180 / Math.PI), d => set(d * Math.PI / 180), -180, 180, 1)
}

export function slider(title: string, value: number, set: (value: number) => void, min = 0, max = 1, step = .01) {
  const { field, input } = rangeField(title, min, max, value, step)
  input.addEventListener('input', () => set(input.valueAsNumber))
  return field
}
