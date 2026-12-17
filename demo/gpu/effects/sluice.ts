import { display } from './miniature.js'
import { sculpt } from './sluice/sculpt.js'
import { animate } from './sluice/motion.js'
import { view } from './sluice/view.js'
import { surface } from './sluice/surface.js'

export default display(31, animate, view, sculpt, surface)
