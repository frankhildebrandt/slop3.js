import { architecture } from './architecture.js'
import type { Compose } from './stage.js'
import { camera, ride } from './highpass/ride.js'
import { peaks } from './highpass/peaks.js'
import { cabin } from './highpass/cabin.js'

const highpass: Compose = async stage => {
  const layer = await stage.layer(architecture + camera + peaks + cabin)
  const car = layer(ride(stage))
  return () => paint => paint('screen', [car])
}

export default highpass
