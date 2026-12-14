import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { caustics } from '../../../examples/webgpu-caustics.js'
import { absorption } from '../../../examples/webgpu-water-absorption.js'
import { glints } from '../../../examples/webgpu-water-glint.js'
import { surf } from '../../../examples/webgpu-shore-foam.js'
import { windowLight } from '../../../examples/webgpu-refraction-window.js'
import { koi } from './tidepool/koi.js'
import { garden } from './tidepool/garden.js'
import { water } from './tidepool/water.js'

const fragment = [skyNoiseWgsl, ...caustics, ...absorption, ...glints, ...surf, ...windowLight,
  koi, garden, water].join('\n')

export default { fragment }
