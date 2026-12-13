import pkg from '../../package.json'

export const version = pkg.version
export const repository = pkg.repository.replace('github:', 'https://github.com/')
export const install = 'npm i ' + pkg.repository

/** Keep HTML links and machine-readable files under the same Pages project path. */
export function href(path = '') {
  return import.meta.env.BASE_URL + path
}

export const link = {
  modules: href('modules/'),
  snippets: href('snippets/'),
  agents: href('agents/'),
  catalog: href('agents.json'),
  snippet: (id: string) => href(`snippets/${id}/`),
  recipe: (id: string) => href(`agents/${id}.json`),
  demo: (id: string) => href(`demos/index.html#${id}`),
}
