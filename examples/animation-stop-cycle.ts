import { StopCycle } from 'slop3.js/animation/stop-cycle'

export function service(dwell = 2) {
  return new StopCycle([
    { id: 'Dock', dwell, travel: 6 },
    { id: 'Market', dwell, travel: 4 },
    { id: 'Park', dwell, travel: 7 },
  ])
}
