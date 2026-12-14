import { architecture } from './architecture.js'
import { paint, type Compose } from './stage.js'
import { windUp, brass } from './clockwork/rig.js'
import { robot } from './clockwork/robot.js'
import { workshop } from './clockwork/workshop.js'

const clockwork: Compose = async stage => {
  const layer = await stage.layer(architecture + brass + robot + workshop)
  const player = layer(windUp(stage))
  return () => (encoder, output) => paint(encoder, output, [player])
}

export default clockwork
