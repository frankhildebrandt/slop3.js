import { display } from './miniature.js'
import { sculpt } from './moonwalk/sculpt.js'
import { animate } from './moonwalk/motion.js'
import { view } from './moonwalk/view.js'
import { surface } from './moonwalk/surface.js'

export default display(13, animate, view, sculpt, surface)
