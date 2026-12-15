import { FireMotes } from 'slop3.js/geometry/fire-motes'

export function hearth(logs: number) {
  const motes = new FireMotes(logs, (x, y, z, salt) => {
    const n = Math.sin(x * 12 + y * 53 + z + salt) * 43758
    return n - Math.floor(n)
  })
  for (let i = 0; i < logs; i++) motes.add([i, 0, 0], 'campfire')
  return motes
}
