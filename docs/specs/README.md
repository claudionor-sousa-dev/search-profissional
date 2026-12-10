# Especificações (SDD)

Cada funcionalidade tem uma pasta `NNN-nome-curto/` com até três arquivos:

| Arquivo | Conteúdo | Criado com |
| --- | --- | --- |
| `spec.md` | O quê e por quê: requisitos, regras de negócio, critérios de aceitação | `/sdd-spec` |
| `plan.md` | Como: análise técnica, arquivos afetados, dados, testes | `/sdd-plan` |
| `tasks.md` | Tarefas pequenas, dependências, critérios de pronto e status | `/sdd-tasks` |

Os modelos estão em [_templates/](_templates/). A numeração é sequencial e nunca é reutilizada.
O fluxo completo está em [docs/ai/README.md](../ai/README.md).

## Status possíveis

`Rascunho` → `Em revisão` → `Aprovada` → `Em implementação` → `Concluída` (ou `Cancelada`, com o motivo).

## Índice

| Nº | Funcionalidade | Status | Observação |
| --- | --- | --- | --- |
| [001](001-perfil-verificado/spec.md) | Perfil verificado | Concluída | Admin em /admin/verificacoes |
| [002](002-favoritos/spec.md) | Favoritos | Concluída | Página em /favoritos |
| [003](003-filtros-avancados/spec.md) | Filtros avançados e ordenação | Concluída | "Mais próximos" fica para o backend |

## Funcionalidades anteriores ao SDD

Implementadas antes desta estrutura, sem spec. O histórico está nos commits.

| Funcionalidade | Commit |
| --- | --- |
| Avaliações e comentários | `feat: implement customer reviews and ratings` |
| Solicitação de orçamento | `feat: implement quote requests from the public profile` |
| Disponibilidade e filtros de busca | `feat: implement provider availability and search filters` |
| Painel de desempenho | `feat: implement provider performance dashboard` |
| Assistente virtual, assinaturas, painéis, cadastro, tema escuro | ver `git log` |

Para alterar uma delas de forma significativa, crie uma spec nova descrevendo só a mudança.
