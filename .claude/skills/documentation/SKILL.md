---
name: documentation
description: Atualiza a documentação do projeto (specs, índice de specs, CLAUDE.md, regras, skills e README) depois de mudanças, mantendo as instruções sem duplicação e coerentes com o código. Use ao concluir uma funcionalidade ou quando uma convenção mudar.
---

# documentation — Manter a documentação

## Objetivo

Garantir que a documentação descreva o projeto como ele é, com cada informação em **um** lugar só.

## Onde fica cada coisa

| Informação | Lugar |
| --- | --- |
| Produto, usuários, funcionalidades, fluxo de trabalho | `CLAUDE.md` |
| Regras técnicas contínuas | `.claude/rules/*.md` |
| Procedimentos passo a passo | `.claude/skills/*/SKILL.md` |
| Revisores independentes | `.claude/agents/*.md` |
| Requisitos e decisões de uma funcionalidade | `docs/specs/NNN-*/` |
| Situação das funcionalidades | `docs/specs/README.md` e `CLAUDE.md` §4.6 |
| Como usar o ambiente de IA | `docs/ai/README.md` |
| Como rodar o projeto | `README.md` |

## Processo

1. Identifique o que mudou: comportamento, convenção, comando ou estrutura.
2. Atualize só o arquivo dono da informação. Nos outros, use um link em vez de copiar o texto.
3. Ao concluir uma spec: status `Concluída`, `tasks.md` completo, índice atualizado e, se a funcionalidade
   é visível ao usuário, `CLAUDE.md` §4.6.
4. Nova convenção que o código passou a seguir: registre na regra correspondente, com um exemplo real.
5. Verifique se os links relativos apontam para arquivos existentes.

## Estilo

- Português do Brasil, frases curtas, listas e tabelas no lugar de parágrafos longos.
- Exemplos tirados do código real, com caminhos de arquivo.
- `CLAUDE.md` e as regras são carregados em toda sessão: mantenha-os enxutos e mova detalhes para skills.

## Restrições

- Não apagar informação de produto ou regra de negócio sem confirmação do usuário.
- Não documentar intenções como se já existissem: diferencie "implementado" de "planejado".
