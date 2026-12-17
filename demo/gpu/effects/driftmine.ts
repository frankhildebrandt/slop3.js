import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { miniatureLight, pigment } from './miniature-light.js'
import type { Compose } from './stage.js'
import { Model } from './model.js'
import { paint } from './paint.js'
import { vertexFetch, vertexField } from './vertex-field.js'
import { tunnel } from './driftmine/tunnel.js'
import { cart } from './driftmine/cart.js'
import { route } from './driftmine/route.js'
import { driver } from './driftmine/driver.js'
import { crystal } from './driftmine/crystal.js'
import { cavern } from './driftmine/cavern.js'

const driftmine: Compose = async stage => {
  const field = tunnel(stage)
  const body = cart(), gem = new Model()
  gem.rings([0,0,0],[[0,.92],[.78,.79],[1,0]],0xffffff,6)
  const rock = vertexField(stage, gem.vertices), train = vertexField(stage, body)
  const color = 'rgba16float'
  const [sky, wall, subject, light] = await Promise.all([
    stage.layer(skyNoiseWgsl + pigment + route + cavern, { color, depth: 'read' }),
    stage.layer(vertexFetch + paint + pigment + route + crystal, { color, depth: 'write', mesh: { vertices: gem.vertices.length / 8, instances: 128 } }),
    stage.layer(vertexFetch + paint + pigment + route + driver, { color, depth: 'write', mesh: { vertices: body.length / 8, instances: 1 } }),
    miniatureLight(stage),
  ])
  return light([sky(), wall(rock.view,field), subject(train.view)])
}

export default driftmine
