/** Keep catalog labels available without loading any renderer. */
export function runtimeName(requires: readonly string[]) {
  if (requires.includes('WebGL 2 context')) return 'WebGL 2'
  return requires.includes('WebGPU device') ? 'WebGPU' : 'CPU'
}

export function moduleTitle(id: string) {
  const name = id === 'lighting/slots' ? id.replace('/', '-') : id.split('/').at(-1)!
  return name.split('-').map(word => word === 'of' ? word : word[0].toUpperCase() + word.slice(1)).join(' ')
}
