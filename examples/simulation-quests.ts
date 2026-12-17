import { QuestLog } from 'slop3.js/simulation/quests'

export function expedition(progress: number) {
  const log = new QuestLog({ quests: 4, objectives: 8, tally: 100 })
  log.accept('crossing')
  for (let i = 0; i < progress; i++) log.count('crossing', 0, 5)
  if (progress >= 5) log.mark('crossing', 1)
  if (progress >= 6) log.complete('crossing')
  return log.snapshot().crossing
}
