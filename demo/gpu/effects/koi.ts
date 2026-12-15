import { tableau } from './tableau.js'
import { mosaic } from './koi/model.js'
import { glaze, pond } from './koi/glaze.js'

/** Top and two near walls of each ceramic tessera. */
function relief() {
  const { instances } = mosaic()
  const model: number[] = []
  const box = [[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],[-1,-1,-1],[1,-1,-1],[-1,1,-1]]
  const sides = [[0,1,2,3],[4,5,1,0],[6,4,0,3]]
  for (const [face, indices] of sides.entries()) {
    for (const i of [0,1,2,0,2,3]) model.push(...box[indices[i]], face)
  }
  return { model, instances }
}

export default tableau(relief, pond, glaze)
