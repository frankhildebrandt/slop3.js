type Pixels = Uint8Array<ArrayBuffer> | Uint8ClampedArray<ArrayBuffer>

/** Feed large maps to the codec incrementally, sharing the source buffer. */
function stream(bytes: Pixels) {
  let offset = 0
  return new ReadableStream<Pixels>({
    pull(controller) {
      const end = Math.min(offset + 256 * 1024, bytes.length)
      controller.enqueue(bytes.subarray(offset, end))
      offset = end
      if (end === bytes.length) controller.close()
    },
  })
}

/** Losslessly encode raw bytes, including unassociated alpha and non-color data. Requires CompressionStream. */
export async function compressPixels(bytes: Pixels): Promise<Uint8Array<ArrayBuffer>> {
  const compressed = stream(bytes).pipeThrough(new CompressionStream('gzip'))
  return new Uint8Array(await new Response(compressed).arrayBuffer())
}

/** Decode only the expected layout. Reject oversized, truncated and damaged compressed pixel buffers. */
export async function expandPixels(bytes: Uint8Array<ArrayBuffer>, expected: number): Promise<Uint8Array<ArrayBuffer>> {
  if (!(bytes instanceof Uint8Array) || !Number.isSafeInteger(expected) || expected < 1) {
    throw new RangeError('Expected compressed pixels and a positive byte count.')
  }
  const reader = stream(bytes).pipeThrough(new DecompressionStream('gzip')).getReader()
  const out = new Uint8Array(expected)
  let offset = 0
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      out.set(value, offset)
      offset += value.length
    }
    if (offset !== expected) throw new RangeError('Unexpected decoded pixel count.')
    return out
  } finally {
    await reader.cancel()
  }
}
