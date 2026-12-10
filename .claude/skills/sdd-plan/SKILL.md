---
name: sdd-plan
description: Elabora o plano técnico (plan.md) de uma spec aprovada, com arquivos afetados, modelo de dados, estratégia de implementação e de testes baseados no código real. Use depois do sdd-spec e antes do sdd-tasks.
argument-hint: "<NNN>"
---

# sdd-plan — Plano técnico

## Objetivo

Decidir **como** implementar a spec `docs/specs/$ARGUMENTS-*/spec.md` reaproveitando o que já existe,
com caminhos reais de arquivo.

## Quando usar

Depois que a spec foi revisada e as questões em aberto que bloqueiam o plano foram respondidas. Se
ainda houver questões bloqueantes, pergunte ao usuário antes de continuar.

## Processo

1. Leia a spec inteira e as regras em `.claude/rules/`.
2. Investigue o código: procure componentes, hooks, utils e serviços reaproveitáveis (Grep/Glob em
   `src/components`, `src/hooks`, `src/utils`, `src/services`, `src/config`). Leia os arquivos que serão
   alterados.
3. Copie `docs/specs/_templates/plan.md` para a pasta da spec e preencha:
   - **Análise técnica**: o que existe e será reaproveitado, com caminhos.
   - **Modelo de dados**: interfaces, mudanças na `MockDatabase`, nova `DATABASE_VERSION`, seeds,
     cascata em `deleteProvider`, listas de campos editáveis.
   - **Arquivos afetados**: tabela Criar/Alterar com o motivo.
   - **Estratégia**: ordem dados → serviço → componentes → página → rota/navegação → testes.
   - **Testes**: cada CA da spec mapeado para um arquivo de teste.
   - **Riscos** e o que o backend futuro precisará oferecer.
4. Em mudanças arquiteturais (nova camada, novo padrão, mudança na base simulada), peça uma revisão
   independente ao agent `architecture-reviewer` e incorpore o resultado.
5. Atualize o status da spec para `Em revisão` e o índice.
6. Apresente o resumo do plano (principais decisões, arquivos, riscos) e **aguarde aprovação**.

## Restrições

- Seguir os padrões existentes; não propor bibliotecas novas sem justificar e sem pedir aprovação.
- Não planejar refatorações fora do escopo da spec.
- Não escrever código de produção nesta etapa.

## Critérios de qualidade

- Todo arquivo citado existe (ou está marcado como "Criar").
- Todo CA tem um teste previsto.
- As decisões trazem o motivo e as alternativas descartadas, em uma linha cada.
