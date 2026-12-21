// The complexity scan of the files a Unit changed. The branch point is clean, so every finding in
// a changed file arrived with the Unit.
// `npm run complexity` is the scaffold's ESLint run with only the complexity rules (complexity,
// max-depth, max-params, max-lines-per-function); it takes file paths and `--format json`.
// Scope: TypeScript under apps/*/src, apps/*/app (Expo Router routes) and packages/*/src, not tests.
// Usage: node complexity.mjs <run-branch>             prints true or false: are there findings?
//        node complexity.mjs <run-branch> --report    prints the findings as markdown
// A scan that fails prints false: simplify is skipped, never the Unit.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const TS_SCOPE = /^(apps|packages)\/[^/]+\/(src|app)\/.+\.tsx?$/
const TEST_FILE = /(\.test\.tsx?$|\/__tests__\/)/

const [runBranch, flag] = process.argv.slice(2)
const isReport = flag === '--report'
if (!runBranch) {
  console.error('usage: node complexity.mjs <run-branch> [--report]')
  process.exit(2)
}
const root = process.cwd()

/** ESLint's JSON report, from output that npm may have wrapped in other lines. */
function readEslintReport(stdout) {
  const start = stdout.indexOf('[')
  const end = stdout.lastIndexOf(']')
  if (start === -1 || end < start) throw new Error(`the complexity scan printed no JSON report:\n${stdout.slice(-600)}`)
  return JSON.parse(stdout.slice(start, end + 1))
}

function scanTypeScript(files) {
  const scan = spawnSync('npm', ['run', '--silent', 'complexity', '--', '--format', 'json', ...files], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  return readEslintReport(scan.stdout ?? '').flatMap((file) => (file.messages ?? [])
    .filter((message) => message.severity === 2)
    .map((message) => ({ file: file.filePath, line: message.line ?? 0, rule: message.ruleId ?? 'eslint', message: message.message })))
}

function formatFindings(findings) {
  const byFile = Map.groupBy(findings, (f) => f.file.startsWith(`${root}/`) ? f.file.slice(root.length + 1) : f.file)
  return [...byFile].map(([file, list]) => [`### ${file}`, ...list.map((f) => `- line ${f.line} — ${f.rule}: ${f.message}`)].join('\n')).join('\n\n')
}

let findings
try {
  if (!existsSync('package.json')) throw new Error('no package.json: the scaffold is not here, so there is no complexity script')
  const changed = execFileSync('git', ['diff', '--name-only', `${runBranch}...HEAD`], { encoding: 'utf8' }).split('\n').filter((file) => file && existsSync(file))
  const files = changed.filter((file) => TS_SCOPE.test(file) && !TEST_FILE.test(file))
  findings = files.length ? scanTypeScript(files) : []
} catch (err) {
  console.error(`complexity scan failed: ${err.message}`)
  console.log(isReport ? 'The scan failed, so the findings are unknown.' : 'false')
  process.exit(0)
}
if (isReport) console.log(findings.length ? formatFindings(findings) : 'No findings.')
else {
  console.error(`${findings.length} complexity finding${findings.length === 1 ? '' : 's'}`)
  console.log(findings.length ? 'true' : 'false')
}
