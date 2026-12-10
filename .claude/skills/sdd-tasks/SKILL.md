---
name: sdd-tasks
description: Divide o plano técnico de uma spec em tarefas pequenas e executáveis (tasks.md), com dependências, critérios de pronto e status. Use depois do sdd-plan aprovado.
argument-hint: "<NNN>"
---

# sdd-tasks — Dividir em tarefas

## Objetivo

Transformar o `plan.md` da spec `$ARGUMENTS` em uma lista de tarefas que podem ser executadas e
verificadas uma de cada vez.

## Processo

1. Leia `spec.md` e `plan.md` da pasta `docs/specs/$ARGUMENTS-*/`.
2. Copie `docs/specs/_templates/tasks.md` e crie as tarefas agrupadas por área, conforme o projeto:
   **Dados e serviços** (interfaces, base simulada, serviços), **Interface** (componentes, páginas,
   rotas, navegação), **Testes** e **Validação final**. Este projeto não tem backend nem banco reais:
   não crie seções vazias para eles.
3. Para cada tarefa, informe:
   - id sequencial (`T01`, `T02`…) e descrição no imperativo;
   - arquivos envolvidos;
   - `Depende de`;
   - `Pronto quando`: critério objetivo (compila, teste X passa, estado vazio existe…).
4. Tamanho: cada tarefa altera poucos arquivos e deixa o projeto compilando. Se não couber, divida.
5. Os testes de cada CA ficam na mesma tarefa da funcionalidade ou na tarefa seguinte, nunca só no final.
6. Atualize o cabeçalho (`Progresso 0/N`) e apresente a lista ao usuário.

## Restrições

- Não incluir tarefas fora do plano. Se faltar algo no plano, atualize o plano primeiro.
- Não iniciar a implementação: isso é o `sdd-implement`.

## Critérios de qualidade

- A ordem respeita as dependências.
- A última tarefa é a validação final (lint, testes, build, status da spec e índice).
