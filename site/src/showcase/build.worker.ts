import { cube } from './cube.js'
import { families } from './families.js'
import { finishes } from './textures.js'

const scenes = { cube: { build: cube, pose: undefined }, ...families }

self.onmessage = ({ data }: MessageEvent<keyof typeof scenes>) => {
  const { build, pose } = scenes[data]
  const mesh = build()
  const transfer = [mesh.vertices.buffer, mesh.indices.buffer]
  const atlas = data === 'cube' ? finishes(256) : undefined
  if (atlas) transfer.push(atlas.buffer)
  self.postMessage({ id: data, mesh, atlas, pose }, { transfer })
}
