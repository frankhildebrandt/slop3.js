import { once } from 'node:events'
import { createWriteStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { crc32, createDeflate } from 'node:zlib'

function chunk(type, data = Buffer.alloc(0)) {
  const result = Buffer.allocUnsafe(data.length + 12)
  result.writeUInt32BE(data.length)
  result.write(type, 4)
  result.set(data, 8)
  result.writeUInt32BE(crc32(result.subarray(4, 8 + data.length)), 8 + data.length)
  return result
}

/** PNG uses one continuous zlib stream split across consecutive IDAT chunks. */
async function* png(compressed, width, height, channels) {
  yield Buffer.from('89504e470d0a1a0a', 'hex')
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = channels === 4 ? 6 : 0
  yield chunk('IHDR', header)
  for await (const data of compressed) yield chunk('IDAT', data)
  yield chunk('IEND')
}

/** Keep at most one pending strip per output. The pipeline owns and closes the reserved file. */
export class PngWriter {
  constructor(fd, width, height, channels) {
    this.stride = width * channels
    this.deflate = createDeflate()
    this.done = pipeline(this.deflate, input => png(input, width, height, channels), createWriteStream(null, { fd }))
      .catch(error => { this.error = error })
  }

  async write(pixels, rows) {
    if (this.error) throw this.error
    const scanlines = Buffer.allocUnsafe(pixels.length + rows)
    for (let y = 0; y < rows; y++) {
      const offset = y * this.stride
      scanlines[offset + y] = 0
      scanlines.set(pixels.subarray(offset, offset + this.stride), offset + y + 1)
    }
    if (!this.deflate.write(scanlines)) await once(this.deflate, 'drain')
  }

  async finish() {
    this.deflate.end()
    await this.done
    if (this.error) throw this.error
  }

  abort() {
    this.deflate.destroy()
    return this.done
  }
}
