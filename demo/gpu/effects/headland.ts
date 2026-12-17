import { display } from './miniature.js'
import { sculpt } from './headland/sculpt.js'
import { animate, rocks } from './headland/motion.js'
import { view } from './headland/view.js'
import { surface } from './headland/surface.js'

export default display(rocks + 2, animate, view, sculpt, surface)
