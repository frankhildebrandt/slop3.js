import { display } from './miniature.js'
import { sculpt } from './hollow/sculpt.js'
import { animate } from './hollow/motion.js'
import { view } from './hollow/view.js'
import { surface } from './hollow/surface.js'

export default display(513, animate, view, sculpt, surface)
