import { display } from './miniature.js'
import { sculpt } from './angler/sculpt.js'
import { animate } from './angler/motion.js'
import { view } from './angler/view.js'
import { surface } from './angler/surface.js'

export default display(11, animate, view, sculpt, surface)
