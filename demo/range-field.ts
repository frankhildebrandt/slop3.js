import { rangeTouch } from './range-touch.js'

export function rangeField(label: string, min: number, max: number, initial: number, step = 1) {
  const field = document.createElement('label')
  const input = document.createElement('input')
  const value = document.createElement('span')
  input.type = 'range'
  input.min = String(min)
  input.max = String(max)
  input.disabled = min === max
  input.step = String(step)
  input.value = String(initial)
  input.setAttribute('aria-label', label)
  const update = () => {
    value.textContent = input.value
    const progress = min === max ? 0 : (input.valueAsNumber - min) / (max - min)
    input.style.setProperty('--progress', `${100 * progress}%`)
  }
  rangeTouch(input)
  input.oninput = update
  update()
  field.append(label, value, input)
  return { field, input }
}
