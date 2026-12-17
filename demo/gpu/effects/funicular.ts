import { display } from './miniature.js'
import { sculpt } from './funicular/sculpt.js'
import { animate } from './funicular/motion.js'
import { view } from './funicular/view.js'
import { surface } from './funicular/surface.js'

export default display(66, animate, view, sculpt, surface)
