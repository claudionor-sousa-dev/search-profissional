---
name: commit-message
description: Escreve mensagens de commit no padrão do repositório (tipo e descrição em inglês, no imperativo) e organiza os commits por funcionalidade. Use somente quando o usuário pedir para commitar.
---

# commit-message — Commits no padrão do projeto

## Quando usar

Somente quando o usuário pedir commit. Nunca faça commit, push ou merge por iniciativa própria.

## Formato

```text
<tipo>: <descrição em inglês, imperativo, minúsculas, sem ponto final>
```

Tipos usados no histórico: `feat`, `test`, `docs`, `chore`. Também aceitos: `fix`, `refactor`, `style`, `perf`.

Exemplos reais do `git log`:

```text
feat: implement provider performance dashboard
feat: implement quote requests from the public profile
test: add unit tests
docs: add project specifications and Claude Code guidelines
chore: initial project setup with React, TypeScript and Vite
```

## Processo

1. `git status` e `git diff` para ver tudo o que será incluído. Não inclua arquivos fora do pedido
   (ex.: `coverage/`, `dist/`, arquivos locais).
2. Um commit por funcionalidade ou etapa. Se o usuário pedir commits separados, agrupe os arquivos
   por funcionalidade.
3. Antes de commitar: `npm run lint` e `npm run test` sem erros (o hook do Claude Code também verifica
   lint e tipos).
4. Descrição curta (até cerca de 72 caracteres) sobre o resultado para o usuário, não sobre o processo.
5. Acrescente os trailers de autoria exigidos pela ferramenta, se houver.
6. Informe o hash e o branch. Não faça push sem pedido.

## Restrições

- Nunca use `--no-verify`, `--amend` em commits já enviados nem `push --force` sem pedido explícito.
- Não commitar segredos (`.env*`, credenciais).
