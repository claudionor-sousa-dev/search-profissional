# NNN — Nome da funcionalidade · Plano técnico

| Campo | Valor |
| --- | --- |
| Spec | [spec.md](spec.md) |
| Status | Rascunho · Aprovado |
| Atualizado em | AAAA-MM-DD |

## 1. Análise técnica

O que já existe e será reaproveitado (componentes, serviços, hooks, utils), com caminhos de arquivo.
Lacunas encontradas.

## 2. Arquitetura envolvida

Camadas tocadas: interface → página/componente → hook → serviço → base simulada.
Decisões e alternativas descartadas (curto, com o motivo).

## 3. Modelo de dados

- Interfaces novas ou alteradas (`src/interfaces/…`).
- Mudanças na `MockDatabase`: novas coleções/campos, `DATABASE_VERSION` (atual → nova), seeds,
  exclusão em cascata em `deleteProvider`, campos editáveis nas listas de permissão.
- O que precisará existir no backend futuro (endpoints e entidades equivalentes).

## 4. Arquivos afetados

| Ação | Arquivo | Motivo |
| --- | --- | --- |
| Criar | `src/…` | … |
| Alterar | `src/…` | … |

## 5. Estratégia de implementação

Ordem dos passos (dados → serviço → componentes → página → rota/navegação → testes) e como cada
etapa fica verificável sozinha.

## 6. Impactos

- Integrações (WhatsApp, busca, painel, admin).
- Dados existentes no navegador (versão da base simulada).
- Desempenho e tamanho do bundle (páginas novas com `lazyPage`).
- Acessibilidade e responsividade.

## 7. Estratégia de testes

| Critério | Teste | Tipo |
| --- | --- | --- |
| CA-01 | `src/…/Arquivo.test.tsx` — "descrição do it" | página / serviço / util |

Validação final: `npm run lint`, `npm run test`, `npm run build`.

## 8. Riscos

- Risco → mitigação.
