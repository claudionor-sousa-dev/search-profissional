// Hook PreToolUse (Bash): antes de um `git commit` feito pelo Claude, roda lint e checagem de tipos.
// Se algo falhar, bloqueia o commit (exit 2) e devolve a saída para correção.
// Os testes completos ficam no fluxo (sdd-implement / commit-message) porque demoram mais.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

let command = ''
try {
  const input = JSON.parse(readFileSync(0, 'utf8'))
  command = input?.tool_input?.command ?? ''
} catch {
  process.exit(0)
}

if (!/\bgit\b[^|;&]*\bcommit\b/.test(command)) process.exit(0)

const checks = ['npx oxlint --deny-warnings', 'npx tsc -b']

for (const check of checks) {
  const result = spawnSync(check, { cwd: projectDir, encoding: 'utf8', shell: true })
  if (result.status !== 0) {
    process.stderr.write(
      `Commit bloqueado: "${check}" falhou. Corrija antes de commitar.\n${result.stdout}${result.stderr}`,
    )
    process.exit(2)
  }
}
