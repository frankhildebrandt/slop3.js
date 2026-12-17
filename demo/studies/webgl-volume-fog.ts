import type { DemoContext } from '../context.js'
import { mist } from './mist.js'

export default function preview(demo: DemoContext) {
  mist(demo, false)
}
