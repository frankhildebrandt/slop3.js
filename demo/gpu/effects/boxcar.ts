import { display } from './miniature.js'
import { sculpt } from './boxcar/sculpt.js'
import { animate } from './boxcar/motion.js'
import { view } from './boxcar/view.js'
import { surface } from './boxcar/surface.js'

export default display(67, animate, view, sculpt, surface)
