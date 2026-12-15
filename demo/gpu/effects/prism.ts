import { tableau } from './tableau.js'
import { prismStack } from './prism/model.js'
import { spectrum } from './prism/spectrum.js'
import { studio } from './prism/studio.js'

export default tableau(prismStack, studio, spectrum)
