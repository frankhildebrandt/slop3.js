import { display } from './miniature.js'
import { sculpt } from './uplift/sculpt.js'
import { animate } from './uplift/motion.js'
import { view } from './uplift/view.js'
import { surface } from './uplift/surface.js'

export default display(10, animate, view, sculpt, surface)
