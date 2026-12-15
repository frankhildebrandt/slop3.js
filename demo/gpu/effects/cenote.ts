import { diorama } from './diorama.js'
import { springs } from './cenote/model.js'
import { mineral } from './cenote/mineral.js'
import { islands } from './cenote/islands.js'

export default diorama(() => springs().vertices, islands, mineral)
