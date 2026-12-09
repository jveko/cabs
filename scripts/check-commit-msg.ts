// Enforces Conventional Commits: `type(scope): subject`, lowercase, no trailing period.
const file = process.argv[2]
if (!file) throw new Error('usage: check-commit-msg <commit-msg-file>')

const header = (await Bun.file(file).text()).split('\n')[0]?.trim() ?? ''
const types = [
  'feat',
  'fix',
  'refactor',
  'docs',
  'test',
  'chore',
  'perf',
  'ci',
  'build',
  'style',
  'revert',
]
const pattern = new RegExp(`^(${types.join('|')})(\\([a-z0-9-]+\\))?!?: [a-z].*[^.]$`)

if (!pattern.test(header) && !header.startsWith('Merge ')) {
  console.error(`✖ Invalid commit message: "${header}"
  Expected: type(scope): subject   e.g. feat(web): add category filter
  Types: ${types.join(', ')}
  Scopes: web, api, contract, db, e2e, repo`)
  process.exit(1)
}
