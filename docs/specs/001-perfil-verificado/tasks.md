# 001 — Perfil verificado · Tarefas

| Campo | Valor |
| --- | --- |
| Spec | [spec.md](spec.md) |
| Plano | [plan.md](plan.md) |
| Progresso | 8/8 concluídas |

Legenda: `[ ]` pendente · `[~]` em andamento · `[x]` concluída · `[!]` bloqueada (explique)

## Dados e serviços

- [x] **T01** — Modelo de dados da verificação.
  - Arquivos: `src/interfaces/VerificationInterface.ts`, `ProviderAccountInterface.ts`,
    `ProfessionalInterface.ts`, `src/config/verificationOptions.ts`, `src/services/mocks/verification.ts`,
    `database.ts`, `seed.ts`, `professionals.ts`, `src/services/registrationService.ts`,
    `src/utils/providerMapper.ts`
  - Depende de: —
  - Pronto quando: `DATABASE_VERSION` 7; seed com os 4 status; novos cadastros "não solicitada";
    `Professional.verified`; projeto compila e testes atuais passam.

- [x] **T02** — Serviço de verificação e perda do selo (RN-01 a RN-04).
  - Arquivos: `src/services/verificationService.ts`, `src/services/providerAccountService.ts`,
    `verificationService.test.ts` (inclui os casos da perda do selo)
  - Depende de: T01
  - Pronto quando: testes de CA-01, CA-03, CA-06 e CA-07 (serviço) passam.

## Interface

- [x] **T03** — Selo público no card e no perfil.
  - Arquivos: `src/components/VerifiedBadge/`, `ProfessionalCard.tsx`, `ProfessionalProfileContent.tsx`
  - Depende de: T01
  - Pronto quando: selo com texto visível; testes do card e de CA-05 passam.

- [x] **T04** — Cartão de verificação no painel do prestador.
  - Arquivos: `src/pages/ProviderPanel/ProviderOverview/components/VerificationCard/`, `ProviderOverview.tsx`
  - Depende de: T02
  - Pronto quando: mostra os 4 status, motivo da rejeição, confirmação dos dados antes do pedido;
    testes de CA-01 e CA-04 (página) passam.

- [x] **T05** — Aviso de perda do selo na edição do perfil.
  - Arquivos: `src/pages/ProviderPanel/ProviderProfileEdit/ProviderProfileEdit.tsx`
  - Depende de: T02
  - Pronto quando: `ConfirmDialog` aparece só se nome/tipo/documento mudarem com status verificado ou
    em análise; teste de CA-07 (página) passa.

- [x] **T06** — Página "Verificações" do administrador.
  - Arquivos: `src/pages/AdminPanel/AdminVerifications/` (+ `components/RejectVerificationDialog/`),
    `src/config/app.ts`, `src/config/navigation.ts`, `src/routes/AppRoutes/AppRoutes.tsx`
  - Depende de: T02, T03
  - Pronto quando: filtro por status, aprovar com confirmação, rejeitar com motivo; estados de
    carregamento/erro/vazio; testes de CA-02 e CA-03 (página) passam.

- [x] **T07** — Status da verificação no detalhe do prestador (admin).
  - Arquivos: `src/pages/AdminPanel/AdminProviderDetail/AdminProviderDetail.tsx`
  - Depende de: T06
  - Pronto quando: status visível com link para "Verificações".

## Validação final

- [x] **T08** — `npm run lint`, `npm run test`, `npm run build`; spec `Concluída`; índice e `CLAUDE.md` §4.6
  atualizados.

## Registro

| Data | Tarefa | Observação |
| --- | --- | --- |
| 2026-12-10 | T01 | Versão 7 da base. Seed: p-02, p-03, p-05 e p-11 verificados; p-06 e p-12 em análise; p-09 rejeitado. |
| 2026-12-10 | T02 | Regras de texto e documento em `utils/verification.ts`, compartilhadas pelo serviço e pelas telas. 12 testes. |
| 2026-12-10 | T03 | Selo antes do badge de disponibilidade. CA-05 confere o HTML do perfil do p-09 (rejeitado). |
| 2026-12-10 | T04 | O pedido usa o `ConfirmDialog` com os dados a confirmar. Sem CPF/CNPJ, mostra link para Editar perfil. |
| 2026-12-10 | T05 | O formulário espera a decisão do aviso; cancelar mantém as alterações na tela, sem salvar. |
| 2026-12-10 | T06 | Filtro na URL (`?situacao=`), como em Assinaturas; lista em cards com as ações de cada pedido. |
| 2026-12-10 | T07 | Status na seção Resumo, com link para a fila ou para o filtro da situação. |
| 2026-12-10 | T08 | Lint sem avisos, 362 testes passando e build OK. |
