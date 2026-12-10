---
name: bug-investigation
description: Investiga e corrige bugs reproduzindo o problema com um teste, encontrando a causa raiz e aplicando a menor correção possível. Use quando o usuário relatar erro, comportamento inesperado ou teste falhando.
argument-hint: "<descrição do problema>"
---

# bug-investigation — Investigar e corrigir bugs

## Objetivo

Corrigir a **causa**, não o sintoma, com um teste de regressão e sem efeitos colaterais.

## Processo

1. **Entender**: o que era esperado, o que aconteceu, em qual rota e com qual conta
   (`config/demoAccounts.ts`). Se faltar informação que muda a investigação, pergunte.
2. **Reproduzir** com um teste que falha (skill `testing`). Se não for possível automatizar, descreva os
   passos manuais.
3. **Localizar**: siga o fluxo de dados tela → hook → serviço → base simulada. Suspeitos comuns no projeto:
   - campo novo ausente de `SELF_EDITABLE_FIELDS`/`ADMIN_EDITABLE_FIELDS` (o valor some ao salvar);
   - `DATABASE_VERSION` não incrementada (dados antigos no `localStorage` com formato errado);
   - função de carga instável no `useRemoteData`/`useAsync` (recarrega em loop);
   - datas: fuso horário (`toLocalDateKey` vs `toISOString`) e `Date.now()` no render;
   - textos com espaços diferentes no nome acessível em testes (peculiaridade do jsdom).
4. **Causa raiz**: explique em uma ou duas frases por que acontece.
5. **Corrigir** com a menor mudança que resolve a causa. Não refatore código vizinho.
6. **Validar**: o teste novo passa, os relacionados também, depois `npm run lint`, `npm run test` e
   `npm run build`.
7. **Relatar**: causa, correção, teste adicionado e outros pontos com o mesmo problema
   (sem corrigi-los sem pedido).

## Restrições

- Não silenciar erros (`catch` vazio, `as` forçado, `// @ts-ignore`) para "resolver".
- Não alterar testes existentes para fazê-los passar, a menos que o teste esteja errado. Nesse caso,
  explique o motivo.
- Bug que revela requisito indefinido: pergunte ao usuário e registre na spec correspondente.

## Critérios de qualidade

- Teste de regressão que falhava antes da correção.
- Diff pequeno e focado.
