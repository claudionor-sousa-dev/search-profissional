# Achei — Marketplace de Prestadores de Serviços

Plataforma web que conecta clientes a profissionais autônomos e empresas de serviços: busca por
serviço, categoria e cidade, perfil público com galeria, avaliações e contato por WhatsApp, além de
painéis para o prestador e a administração.

> O backend ainda não foi definido. Os dados ficam numa base simulada no `localStorage` do navegador
> (`src/services/mocks/`), com contas de demonstração.

## Tecnologias

React 19 · TypeScript · Vite 8 · React Router 7 · SCSS Modules · Vitest + Testing Library · oxlint

## Como rodar

```bash
npm install
npm run dev
```

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run lint` | Análise estática (oxlint) |
| `npm run test` | Testes (Vitest) |
| `npm run test:watch` | Testes em modo observação |
| `npm run test:coverage` | Cobertura em `coverage/` |
| `npm run build` | Checagem de tipos + build de produção |
| `npm run preview` | Serve o build localmente |

Contas de demonstração (prestador e administrador): `src/config/demoAccounts.ts`.

## Estrutura

```text
src/
  components/  pages/  interfaces/  services/ (mocks/)  hooks/  utils/  config/  routes/  styles/  test/
docs/
  specs/       especificações das funcionalidades (SDD)
  ai/          guia do desenvolvimento assistido por IA
```

As convenções do projeto estão em [CLAUDE.md](CLAUDE.md) e [.claude/rules/](.claude/rules/).

## Desenvolvimento assistido por IA

O projeto usa Spec-Driven Development com o Claude Code: especificação, plano e tarefas antes do
código, com skills, agents e hooks versionados. Veja [docs/ai/README.md](docs/ai/README.md).
