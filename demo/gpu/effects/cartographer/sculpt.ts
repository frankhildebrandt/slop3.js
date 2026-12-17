import { Forms } from '../forms.js'

export function sculpt() {
  const m = new Forms()
  const wood = 0x84381e, gold = 0xffc762, cream = 0xffedb5
  m.rings([0, 0, 0], [[-.138, .472, .054], [.064, .832, .244], [.128, .852, .244]], wood, 24)
  m.rings([0, 0, 0], [[.128, .876, .259], [.179, .876, .259]], gold, 24)
  m.rod([.661, .144, 0], [1.052, .39, 0], .022, wood)
  for (const [x, h] of [[-.273, 1.15], [.274, .93]]) {
    m.rod([x, .11, 0], [x, h, 0], .028, wood)
    for (const y of [.23, .62]) {
      const w = y > .3 ? .179 : .263
      const top = y > .3 ? h - .069 : .589
      m.rod([x - w, top, 0], [x + w, top, 0], .018, wood)
      for (let k = 0; k < 8; k++) {
        const point = (i: number, sign: number): [number, number, number] => {
          const t = i / 8, wind = Math.sin(t * Math.PI)
          return [x + w * (sign * (1.1 - t * .24) + wind * .275), y + t * (top - y), .018 + wind * .152]
        }
        m.quad(point(k, -1), point(k, 1), point(k + 1, 1), point(k + 1, -1), k === 4 ? 0xf59854 : cream)
      }
    }
    m.face([x, h, 0], [x, h - .135, 0], [x - .323, h - .061, 0], 0xf03722)
  }
  for (let i = -3; i <= 3; i++) m.oval([i * .17, .044, .245 - .008 * i * i], [.039, .035, .031], gold)
  return m.vertices
}
