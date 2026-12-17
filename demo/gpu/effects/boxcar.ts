import { display } from './miniature.js'
import { sculpt } from './boxcar/sculpt.js'
import { animate, controls } from './boxcar/motion.js'
import { view } from './boxcar/view.js'
import { surface } from './boxcar/surface.js'

export default display(controls + 1, animate, view, sculpt, surface)
