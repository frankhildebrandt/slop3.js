import { splitFlap } from 'slop3.js/animation/split-flap'

/** Change the six letters of a station board in sequence. Pause between destinations. */
export const stations = ['LISBON', 'VIENNA', 'LONDON', 'BERLIN']

export function departureBoard(seconds: number, stagger = .09) {
  const step = Math.floor(seconds / 2)
  return Array.from({ length: 6 }, (_, column) => {
    const age = seconds - step * 2 - column * stagger
    const fall = Math.max(0, Math.min(1, age / .55))
    return splitFlap(step + fall * fall, stations.length)
  })
}
