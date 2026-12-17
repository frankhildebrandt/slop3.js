import { display } from './miniature.js'
import { sculpt } from './hare/sculpt.js'
import { animate } from './hare/motion.js'
import { view } from './hare/view.js'
import { surface } from './hare/surface.js'

export default display(7, animate, view, sculpt, surface)
