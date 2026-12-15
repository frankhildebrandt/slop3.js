import { CloudDecks } from 'slop3.js/animation/cloud-decks'

export function weatherFront(cover: number, storms: number) {
  const sky = new CloudDecks()
  return sky.sample({ cloud: cover, rain: 0, snow: 0, storms })
}
