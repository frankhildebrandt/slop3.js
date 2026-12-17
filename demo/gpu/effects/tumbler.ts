import { display } from './miniature.js'
import { sculpt } from './tumbler/sculpt.js'
import { animate } from './tumbler/motion.js'
import { view } from './tumbler/view.js'
import { surface } from './tumbler/surface.js'

export default display(3, animate, view, sculpt, surface)
