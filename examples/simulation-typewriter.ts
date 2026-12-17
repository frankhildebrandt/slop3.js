import { Typewriter } from 'slop3.js/simulation/typewriter'

export function reveal(seconds: number, speed: number) {
  const line = new Typewriter('In orbit. 🪐 All systems ready.', speed, 6)
  line.advance(seconds)
  return line.visible
}
