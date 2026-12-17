import { Buttons, DoubleTap } from 'slop3.js/input/buttons'

export function tapSequence(interval: number, held: boolean) {
  const keys = new Buttons(), pair = new DoubleTap(300)
  keys.press('Space')
  pair.press(0)
  keys.release('Space')
  keys.press('Space')
  if (!held) keys.release('Space')
  return { double: pair.press(interval), ...keys.take('Space') }
}
