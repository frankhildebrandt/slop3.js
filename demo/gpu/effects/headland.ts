import { display } from './miniature.js'
import { sculpt } from './headland/sculpt.js'
import { animate } from './headland/motion.js'
import { view } from './headland/view.js'
import { surface } from './headland/surface.js'

export default display(33, animate, view, sculpt, surface)
