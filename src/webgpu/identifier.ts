const keyword = /^(alias|break|case|const|const_assert|continue|continuing|default|diagnostic|discard|else|enable|false|fn|for|if|let|loop|override|requires|return|struct|switch|true|var|while)$/

/** Restrict generated declarations to simple ASCII identifiers. Shader scope belongs to the caller. */
export function checkIdentifier(name: string) {
  if (!/^(?:[a-zA-Z]|_[a-zA-Z0-9])\w*$/.test(name) || keyword.test(name)) {
    throw new RangeError('Invalid WGSL identifier: ' + name)
  }
}
