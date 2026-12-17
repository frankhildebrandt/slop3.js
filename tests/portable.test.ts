import { readFileSync } from 'node:fs'
import { relative, sep } from 'node:path'
import ts from 'typescript'
import { expect, test } from 'vitest'

interface Manifest {
  exports: Record<string, string | { 'slop3-source': string, default: string }>
  files: string[]
}

test('portable entry points ship their complete source graph and type-check without host globals', () => {
  const pkg: Manifest = JSON.parse(readFileSync('package.json', 'utf8'))
  const roots: string[] = []
  for (const [path, entry] of Object.entries(pkg.exports)) {
    if (typeof entry === 'string') continue
    expect(entry.default).toBe('./dist/' + path.slice(2) + '.js')
    expect(entry['slop3-source']).toBe('./src/' + path.slice(2) + '.ts')
    roots.push(entry['slop3-source'])
  }
  expect(roots).toContain('./src/physics/sweep.ts')
  const program = ts.createProgram(roots, {
    strict: true, noEmit: true, types: [], target: ts.ScriptTarget.ES2022,
    lib: ['lib.es2022.d.ts'], module: ts.ModuleKind.NodeNext,
  })
  for (const source of program.getSourceFiles()) {
    if (program.isSourceFileDefaultLibrary(source)) continue
    const name = relative(process.cwd(), source.fileName).split(sep).join('/')
    expect(pkg.files.some(file => file === name || name.startsWith(file + '/')), name).toBe(true)
  }
  const diagnostics = ts.getPreEmitDiagnostics(program)
  expect(diagnostics.map(diagnostic => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'))).toEqual([])
})
