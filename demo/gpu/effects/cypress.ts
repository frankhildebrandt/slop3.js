import { field } from './field-texture.js'
import { woodland } from './cypress/model.js'
import { torii } from './cypress/torii.js'
import { grove } from './cypress/grove.js'
import type { Compose } from './stage.js'

const cypress: Compose = async stage => {
  const { texels, width } = woodland()
  const light = field(stage, width, 'rgba32float').update(texels)
  const shade = await stage.layer(torii + grove)
  const layers = [shade(light)]
  return () => paint => paint('screen', layers)
}

export default cypress
