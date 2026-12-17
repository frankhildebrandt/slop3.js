import { display } from './miniature.js'
import { sculpt } from './cartographer/sculpt.js'
import { animate } from './cartographer/motion.js'
import { view } from './cartographer/view.js'
import { surface } from './cartographer/surface.js'

export default display(771, animate, view, sculpt, surface)
