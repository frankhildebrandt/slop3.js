import { ThreatTable } from 'slop3.js/simulation/threat'

export function choose(score: number, lead: number) {
  const table = new ThreatTable(lead)
  table.add('north', 10)
  table.add('east', score)
  return table.target('north', 0)
}
