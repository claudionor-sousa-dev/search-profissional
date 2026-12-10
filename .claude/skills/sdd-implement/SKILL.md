---
name: sdd-implement
description: Implementa as tarefas de uma spec aprovada (docs/specs/NNN-*/tasks.md), uma por vez, validando e atualizando o status. Use quando o usuário pedir para implementar uma spec ou uma tarefa específica.
argument-hint: "<NNN> [T01]"
---

# sdd-implement — Executar as tarefas

## Objetivo

Implementar a spec `$ARGUMENTS` seguindo o `tasks.md`, mantendo o status sempre atualizado e o projeto
funcionando a cada passo.

## Pré-condições

- `spec.md` com status `Aprovada` (ou aprovação explícita do usuário nesta conversa).
- `plan.md` e `tasks.md` existentes. Se faltarem, execute antes `sdd-plan` / `sdd-tasks`.

## Processo

1. Leia `spec.md`, `plan.md` e `tasks.md`. Mude o status da spec para `Em implementação`.
2. Escolha a tarefa: a informada em `$ARGUMENTS` ou a próxima `[ ]` cujas dependências estejam `[x]`.
3. Marque `[~]` e implemente seguindo as regras em `.claude/rules/` e, conforme a área, as skills
   `frontend-development`, `mock-services` e `testing`.
4. Valide a tarefa: rode os testes relacionados (`npm run test -- NomeDoArquivo`) e confira o critério
   "Pronto quando".
5. Marque `[x]`, atualize `Progresso` e acrescente uma linha no **Registro** (data, tarefa,
   observações e desvios do plano).
6. Repita até concluir o que o usuário pediu. Se o plano se mostrar errado, **pare**, atualize o
   `plan.md`/`tasks.md` e informe o usuário antes de seguir.
7. Ao terminar todas as tarefas:
   - `npm run lint`, `npm run test` e `npm run build`;
   - em mudanças grandes, peça uma revisão ao agent `code-reviewer` e corrija os problemas confirmados;
   - spec com status `Concluída` e índice `docs/specs/README.md` atualizado.
8. Relate ao usuário em português: o que mudou, como validar manualmente (rota, conta de demonstração)
   e pendências. Não faça commit sem pedido; quando pedido, use a skill `commit-message`.

## Restrições

- Uma funcionalidade por vez. Não adiante tarefas de outras specs.
- Não altere recursos fora do escopo da spec. Problemas encontrados fora dele são relatados, não corrigidos.
- Não instale dependências sem aprovação.
- Nunca marque `[x]` com teste falhando. Use `[!]` com a explicação se estiver bloqueado.

## Critérios de qualidade

- Todos os CAs da spec cobertos por testes que passam.
- Lint, testes e build sem erros.
- `tasks.md` reflete exatamente o que foi feito.
