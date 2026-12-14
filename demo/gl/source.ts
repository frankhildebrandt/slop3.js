/** Several recipes share the same sky noise or lens hash. Keep the first definition. */
export function source(...parts: (string | string[])[]) {
  return [...new Set(parts.flat())].join('\n')
}
