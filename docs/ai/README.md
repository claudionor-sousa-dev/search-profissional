# Desenvolvimento assistido por IA

Guia prático do ambiente configurado para o **Claude Code** (extensão do VS Code ou CLI) neste projeto.
Tudo o que está aqui é versionado no repositório e vale para qualquer pessoa que clonar o projeto.

## 1. Visão geral

```text
CLAUDE.md                      contexto do produto, comandos e fluxo de trabalho (carregado sempre)
.claude/
  settings.json                permissões pré-aprovadas e hooks (compartilhado)
  rules/                       regras contínuas (carregadas automaticamente)
  skills/                      procedimentos acionáveis por /nome ou automaticamente
  agents/                      subagentes revisores/especialistas
  hooks/                       scripts Node usados pelos hooks
docs/
  ai/README.md                 este guia
  specs/                       especificações SDD (spec, plan, tasks) + templates + índice
```

| Recurso | O que é | Quando atua |
| --- | --- | --- |
| `CLAUDE.md` | Contexto do produto e fluxo | Toda sessão |
| Rules | Restrições técnicas | Sempre. Algumas só ao mexer em arquivos que casam com o campo `paths` |
| Skills | Procedimentos passo a passo | Quando você digita `/nome` ou quando o Claude reconhece a situação |
| Agents | Revisões e testes em contexto separado | Quando você pede ou quando uma skill indica |
| Hooks | Verificações automáticas | Após editar um arquivo `.ts`/`.tsx` e antes de `git commit` |

## 2. Spec-Driven Development (SDD)

Toda funcionalidade nova ou mudança de comportamento passa por três documentos em
`docs/specs/NNN-nome/` antes do código:

| Etapa | Arquivo | Pergunta que responde | Comando |
| --- | --- | --- | --- |
| Especificar | `spec.md` | O quê e por quê? Como saberemos que está pronto? | `/sdd-spec` |
| Planejar | `plan.md` | Como, com quais arquivos e dados, e como testar? | `/sdd-plan NNN` |
| Dividir | `tasks.md` | Em que passos pequenos e verificáveis? | `/sdd-tasks NNN` |
| Implementar | código + `tasks.md` | Execução com status atualizado | `/sdd-implement NNN` |

Pontos de aprovação: depois da **spec** (responder às questões em aberto) e depois do **plano**.
O Claude para e espera nesses pontos.

Não precisa de spec: correção pequena, ajuste de texto, dúvida, investigação.

### Status

- Spec: `Rascunho` → `Em revisão` → `Aprovada` → `Em implementação` → `Concluída`.
- Tarefas: `[ ]` pendente, `[~]` em andamento, `[x]` concluída, `[!]` bloqueada.

O índice com a situação de todas as specs fica em [docs/specs/README.md](../specs/README.md).

## 3. Exemplo completo: favoritos (spec 002)

A spec já existe como rascunho: [docs/specs/002-favoritos/spec.md](../specs/002-favoritos/spec.md).

1. **Revisar a spec**

   ```text
   /sdd-spec 002
   ```

   Responda à questão em aberto (ex.: "acesso pelo cabeçalho, com contador"). O Claude atualiza a
   spec. Quando estiver de acordo, diga "spec aprovada".

2. **Planejar**

   ```text
   /sdd-plan 002
   ```

   O Claude investiga o código e propõe, por exemplo: um hook de favoritos com `localStorage`, botão
   no `ProfessionalCard` e no perfil, página `pages/Favorites`, rota em `ROUTES` e testes para
   CA-01 a CA-04. Em decisões de arquitetura, ele consulta o agent `architecture-reviewer`.
   Aprove ou peça ajustes.

3. **Dividir**

   ```text
   /sdd-tasks 002
   ```

   Gera `tasks.md` com T01…Tn, dependências e o critério de pronto de cada tarefa.

4. **Implementar**

   ```text
   /sdd-implement 002
   /sdd-implement 002 T03
   ```

   A primeira forma executa as tarefas na ordem; a segunda, só uma. A cada tarefa: implementa, roda os
   testes relacionados, marca `[x]` e registra. No fim, roda lint, testes e build, pede revisão ao
   `code-reviewer` em mudanças grandes e marca a spec como `Concluída`.

5. **Validar e versionar**: teste manualmente (conta de demonstração em `src/config/demoAccounts.ts`)
   e, quando quiser, peça "faz o commit". A skill `commit-message` segue o padrão do repositório.

Também é possível pedir em linguagem natural ("vamos especificar a funcionalidade de favoritos"): o
Claude reconhece a skill pela descrição.

## 4. Skills

Ficam em `.claude/skills/<nome>/SKILL.md`. Acione com `/nome [argumentos]` ou deixe o Claude escolher.

| Skill | Use para |
| --- | --- |
| `sdd-spec` | Criar ou revisar a especificação de uma funcionalidade |
| `sdd-plan` | Plano técnico de uma spec |
| `sdd-tasks` | Quebrar o plano em tarefas |
| `sdd-implement` | Executar as tarefas com validação e status |
| `frontend-development` | Componentes, páginas, rotas e SCSS (com [exemplos](../../.claude/skills/frontend-development/reference/examples.md)) |
| `mock-services` | Serviços, base simulada, permissões. Faz o papel de backend, API e banco enquanto eles não existem |
| `testing` | Testes de utils, serviços, componentes e fluxos de página |
| `bug-investigation` | Reproduzir, achar a causa raiz e corrigir com teste de regressão |
| `documentation` | Manter specs, regras e guias coerentes, sem duplicação |
| `commit-message` | Commits no padrão `tipo: descrição em inglês` (só quando você pedir) |

Exemplos:

```text
/bug-investigation a disponibilidade salva mas some ao recarregar o painel
/testing src/utils/availability.ts
/frontend-development criar um componente de selo reutilizável para o perfil verificado
```

**Recursos nativos do Claude Code que complementam as skills** (já vêm com a ferramenta, não foram
recriados aqui): `/code-review` (revisão do diff), `/security-review` (revisão de segurança das
mudanças) e `/simplify`.

## 5. Agents (subagentes)

Ficam em `.claude/agents/`. Rodam em contexto separado, o que é útil para revisão independente ou
trabalho em paralelo.

| Agent | Responsabilidade | Altera arquivos? |
| --- | --- | --- |
| `code-reviewer` | Revisa o `git diff` contra as regras, a spec e os CAs; lista problemas confirmados | Não |
| `architecture-reviewer` | Revisa um `plan.md` antes da implementação (reaproveitamento, camadas, dados, backend futuro) | Não |
| `test-specialist` | Escreve e roda testes de uma spec ou área; reporta bugs sem corrigi-los | Só `*.test.ts(x)` |

Como acionar (em linguagem natural):

```text
use o agent code-reviewer para revisar as alterações pendentes
peça ao architecture-reviewer para revisar o plano da spec 001
use o test-specialist para cobrir os critérios de aceitação da spec 003 enquanto implemento a interface
```

O comando `/agents` lista e edita os agents disponíveis.

Por que não há agents de frontend, backend ou segurança: o frontend é coberto pela skill
`frontend-development` (um agent só duplicaria); não existe backend; segurança é coberta pela regra
`security.md`, pelo `code-reviewer` e pelo `/security-review` nativo.

## 6. Rules

Ficam em `.claude/rules/` e são carregadas automaticamente. As que têm `paths` no cabeçalho só entram no
contexto quando o Claude trabalha em arquivos correspondentes, o que economiza contexto.

| Regra | Escopo |
| --- | --- |
| `project-structure.md` | Sempre: pastas, nomenclatura, organização |
| `code-standards.md` | Sempre: TypeScript, estados de tela, erros, dependências |
| `security.md` | Sempre: autorização, dados pessoais, links, segredos |
| `components-and-styles.md` | `src/components`, `src/pages`, `src/styles`, `*.scss` |
| `services-and-mocks.md` | `src/services`, `src/interfaces`, `src/config` |
| `testing.md` | `*.test.ts(x)` e `src/test` |

Use `/memory` para conferir quais arquivos de instrução estão carregados na sessão.

## 7. Hooks

Configurados em `.claude/settings.json`; scripts em `.claude/hooks/` (Node, sem dependências).

| Hook | Evento | O que faz |
| --- | --- | --- |
| `lint-edited-file.mjs` | Depois de `Edit`/`Write`/`MultiEdit` em `src/**/*.ts(x)` | Roda o oxlint no arquivo. Avisos e erros voltam para o Claude corrigir na hora |
| `check-before-commit.mjs` | Antes de um comando Bash com `git commit` | Roda `oxlint --deny-warnings` e `tsc -b`. Se falhar, **bloqueia o commit** |

Os hooks valem só para ações do Claude. Para commits feitos por você no terminal, veja a seção 9.

Para desativar temporariamente, use `/hooks` ou crie `.claude/settings.local.json` (pessoal, fora do
Git) com `"disableAllHooks": true`.

## 8. Permissões

`.claude/settings.json` pré-aprova comandos de leitura e validação para reduzir confirmações:
`npm run lint|test|build`, `npx vitest run`, `npx tsc -b`, `npx oxlint`, `git status|diff|log|show`.
Commits, push, instalação de pacotes e demais comandos continuam pedindo confirmação.
Preferências pessoais vão em `.claude/settings.local.json` (ignorado pelo Git).

## 9. Recursos que dependem de ação manual

| Recurso | Situação | Como configurar |
| --- | --- | --- |
| Verificação antes de commits manuais | Não configurado (evitar dependência como Husky) | Crie `.githooks/pre-commit` com `npx oxlint --deny-warnings && npx tsc -b` e rode `git config core.hooksPath .githooks` |
| CI (GitHub Actions) | Não configurado | Workflow com `npm ci`, `npm run lint`, `npm run test`, `npm run build` em pull requests |
| Revisão automática de PR | Não configurado | `/install-github-app` no Claude Code (exige permissão de admin no repositório GitHub) |
| MCP de navegador (verificação visual) | Não configurado | Ex.: `claude mcp add playwright -- npx @playwright/mcp@latest` (instala pacote; use escopo local) |
| MCP do GitHub | Desnecessário por ora | O `gh` CLI já atende issues e PRs |
| Backend / API / banco | Não definidos | Quando forem definidos, criar regras e skills próprias e atualizar `mock-services` |

Nenhum MCP foi configurado (`.mcp.json` não existe) porque nenhuma integração externa é necessária hoje.

## 10. Outras ferramentas de IA

Só o Claude Code está configurado. Outras ferramentas **não** leem `CLAUDE.md` nem `.claude/`
automaticamente. Para adotar uma:

- **Ferramentas que leem `AGENTS.md`**: crie um `AGENTS.md` curto que aponte para `CLAUDE.md`,
  `.claude/rules/` e `docs/specs/` em vez de copiar o conteúdo.
- **Cursor ou GitHub Copilot**: crie o arquivo de instruções da ferramenta também apontando para as
  regras existentes.

As regras são Markdown comum, então qualquer ferramenta pode ler os mesmos arquivos.

## 11. Dicas de contexto

- Comece funcionalidades em uma sessão nova ou depois de `/clear`. A spec e as tasks guardam o estado
  entre sessões.
- Em sessões longas, `/compact` resume o histórico. O `tasks.md` atualizado evita perder o progresso.
- Peça uma funcionalidade por vez e confirme antes da próxima.
