// Hook PostToolUse (Edit/Write/MultiEdit): roda o oxlint no arquivo .ts/.tsx recém-editado.
// Em caso de aviso ou erro, devolve a saída ao Claude (exit 2) para que ele corrija na hora.
// Não bloqueia nada: a edição já foi feita; só dá retorno rápido.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

let filePath = ''
try {
  const input = JSON.parse(readFileSync(0, 'utf8'))
  filePath = input?.tool_input?.file_path ?? ''
} catch {
  process.exit(0) // entrada inesperada: não atrapalha o fluxo
}

const relative = path.relative(projectDir, path.resolve(projectDir, filePath))
const isSource = /^src[\\/].+\.tsx?$/.test(relative)
if (!isSource || !existsSync(path.join(projectDir, relative))) process.exit(0)

const result = spawnSync(`npx oxlint --deny-warnings "${relative}"`, {
  cwd: projectDir,
  encoding: 'utf8',
  shell: true,
})

if (result.status !== 0) {
  process.stderr.write(`oxlint encontrou problemas em ${relative}:\n${result.stdout}${result.stderr}`)
  process.exit(2)
}
