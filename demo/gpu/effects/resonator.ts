import { display } from './miniature.js'
import { sculpt } from './resonator/sculpt.js'
import { animate } from './resonator/motion.js'
import { view } from './resonator/view.js'
import { surface } from './resonator/surface.js'

export default display(10, animate, view, sculpt, surface)
