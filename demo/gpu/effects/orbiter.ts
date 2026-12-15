import { diorama } from './diorama.js'
import { explorer } from './orbiter/model.js'
import { enamel } from './orbiter/enamel.js'
import { horizon } from './orbiter/horizon.js'

export default diorama(() => explorer().vertices, horizon, enamel)
