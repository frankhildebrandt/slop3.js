import { billboardQuads } from 'slop3.js/geometry/billboards'

export function plume(count = 20, jitter = .8) {
  return billboardQuads(count, i => (i * .618034 + .37) % 1, jitter)
}
