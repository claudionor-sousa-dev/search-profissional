# 001 — Perfil verificado · Plano técnico

| Campo | Valor |
| --- | --- |
| Spec | [spec.md](spec.md) |
| Status | Aprovado |
| Atualizado em | 2026-12-10 |

## 1. Análise técnica

O que já existe e será reaproveitado:

- **Cadastro**: `ProviderAccount` (`src/interfaces/ProviderAccountInterface.ts`) já guarda `name`, `type`
  e `document`, que são os dados a confirmar. Não é preciso upload.
- **Alterações**: `applyProviderPatch` / `validatePatch` (`src/services/mocks/providerRepository.ts`),
  usados pelo prestador (`providerAccountService.updateMyProviderAccount`) e pelo admin
  (`adminProviderService.updateProvider`).
- **Modelo público**: `toProfessional` (`src/utils/providerMapper.ts`) monta o `Professional`; nunca
  inclui `document`.
- **Interface**:
  - `StatusBadge`, que já é usado para "Atende emergências" no card e no perfil;
  - `SectionCard`, `ConfirmDialog`, `Dialog`, `TextAreaField`, `SegmentedControl`, `StatusMessage`, `LoadingState`;
  - painel do prestador: `useProviderPanel()` (`account`, `replaceAccount`), `ProviderOverview`;
  - admin: layout, `ADMIN_NAV_ITEMS` e a página `AdminProviderDetail`.
- **Permissão**: `providers:manage` (só admin) já protege a gestão de prestadores. Será reaproveitada,
  sem criar outra permissão.

Lacunas: não há status de verificação no modelo, nem selo, nem a tela de análise.

## 2. Arquitetura envolvida

Interface (painel, admin, perfil, card) → serviço novo `verificationService` → base simulada (campo
novo dentro do `ProviderAccount`).

Decisões:
- **Status embutido no `ProviderAccount`** (`verification`), em vez de uma coleção própria. Só o último
  resultado é guardado (o histórico está fora do escopo), e a exclusão do prestador já leva junto.
  *Descartado*: coleção `verificationRequests`, que traria mais código sem necessidade agora.
- **Fora das listas de campos editáveis**: a verificação só muda pelas funções do `verificationService`.
  Assim, um `updateMyProviderAccount({ verification })` forjado é descartado pelo `pickAllowed`.
- **Perda do selo (RN-03) no serviço do prestador**: `updateMyProviderAccount` compara `name`, `type` e
  `document` (normalizados) antes de aplicar. Fica fora do `applyProviderPatch` porque alterações do
  admin não devem mexer no status.
- **Público recebe só um booleano**: `Professional.verified`, sem datas, motivo ou revisor.

## 3. Modelo de dados

Novo arquivo `src/interfaces/VerificationInterface.ts`:

```ts
export type VerificationStatus = 'nao-solicitada' | 'em-analise' | 'verificado' | 'rejeitado'

export interface ProviderVerification {
  status: VerificationStatus
  requestedAt: string | null
  reviewedAt: string | null
  /** Administrador que analisou (nome guardado para exibição). */
  reviewedBy: { id: string; name: string } | null
  /** Obrigatório quando rejeitado. */
  rejectionReason: string | null
}

/** Item da fila do administrador. */
export interface VerificationRequest {
  providerId: string
  providerName: string
  type: ProviderType
  document: string
  city: string
  verification: ProviderVerification
}
```

Alterações:
- `ProviderAccount.verification: ProviderVerification`.
- `Professional.verified: boolean`.
- `ProfessionalRecord` (`services/mocks/professionals.ts`): omitir `verified`.
- Base simulada: `DATABASE_VERSION` 6 → **7** (o formato do prestador mudou).
- Seed (`services/mocks/verification.ts`):
  - verificados: p-02, p-03, p-05, p-11;
  - em análise: p-06, p-12;
  - rejeitado com motivo: p-09;
  - demais, inclusive a conta de demonstração p-01: "não solicitada", para testar o fluxo completo.
- Novos cadastros (`registrationService`) começam com "não solicitada".
- Sem cascata extra: o dado está dentro do prestador.

**Backend futuro**:
- `POST /me/verification`;
- `GET /admin/verifications?status=`;
- `POST /admin/verifications/{providerId}/approve`;
- `POST /admin/verifications/{providerId}/reject` (com `reason`);
- o status volta para "não solicitada" no `PATCH /me` quando a identidade muda.

## 4. Arquivos afetados

| Ação | Arquivo | Motivo |
| --- | --- | --- |
| Criar | `src/interfaces/VerificationInterface.ts` | Contratos |
| Criar | `src/config/verificationOptions.ts` | Rótulos, tons e ícones por status, `REJECTION_REASON_LIMITS`, `isVerificationStatus` |
| Criar | `src/services/mocks/verification.ts` | Seed determinístico |
| Criar | `src/services/verificationService.ts` | `requestMyVerification`, `listVerificationRequests`, `approveVerification`, `rejectVerification` |
| Criar | `src/components/VerifiedBadge/` | Selo "Perfil verificado" (`StatusBadge` + ícone `shield`) |
| Criar | `src/pages/ProviderPanel/ProviderOverview/components/VerificationCard/` | Status, motivo da rejeição e botão de solicitar com confirmação dos dados |
| Criar | `src/pages/AdminPanel/AdminVerifications/` | Página da fila, com filtro por status e as ações |
| Criar | `src/pages/AdminPanel/AdminVerifications/components/RejectVerificationDialog/` | Motivo obrigatório |
| Alterar | `src/interfaces/ProviderAccountInterface.ts` | Campo `verification` |
| Alterar | `src/interfaces/ProfessionalInterface.ts` | Campo `verified` |
| Alterar | `src/utils/providerMapper.ts` | `verified` no `toProfessional` |
| Alterar | `src/services/mocks/database.ts` | Versão 7 |
| Alterar | `src/services/mocks/seed.ts`, `professionals.ts` | Seed e tipo |
| Alterar | `src/services/registrationService.ts` | Valor inicial |
| Alterar | `src/services/providerAccountService.ts` | RN-03: identidade alterada volta o status para "não solicitada" |
| Alterar | `src/components/ProfessionalCard/ProfessionalCard.tsx` | Selo |
| Alterar | `src/pages/ProfessionalProfile/ProfessionalProfileContent.tsx` | Selo nos badges do topo |
| Alterar | `src/pages/ProviderPanel/ProviderOverview/ProviderOverview.tsx` | Inclui o `VerificationCard` |
| Alterar | `src/pages/ProviderPanel/ProviderProfileEdit/ProviderProfileEdit.tsx` | Aviso (`ConfirmDialog`) antes de salvar identidade alterada com perfil verificado ou em análise |
| Alterar | `src/pages/AdminPanel/AdminProviderDetail/AdminProviderDetail.tsx` | Status da verificação e link para a página |
| Alterar | `src/config/app.ts`, `src/config/navigation.ts`, `src/routes/AppRoutes/AppRoutes.tsx` | Rota `/admin/verificacoes` e item "Verificações" (ícone `shield`) |

## 5. Estratégia de implementação

1. **Dados**: interfaces, opções, seed, versão 7, valor inicial no cadastro, `verified` no
   `toProfessional`. O projeto compila e os testes atuais passam.
2. **Serviço**:
   - `verificationService`, com as regras RN-01, RN-02 e RN-04;
   - motivo da rejeição com 10 a 500 caracteres;
   - aprovar ou rejeitar só pedidos "em análise";
   - RN-03 no `providerAccountService`.
3. **Selo público**: `VerifiedBadge` no card e no perfil.
4. **Painel do prestador**: `VerificationCard` na visão geral e o aviso na edição do perfil.
5. **Admin**: página `AdminVerifications`, com:
   - filtro "Em análise" (padrão), "Verificados" e "Rejeitados" via `SegmentedControl`;
   - lista de cards com nome, tipo, documento, cidade, data do pedido e link para o detalhe;
   - ações Aprovar (`ConfirmDialog`) e Rejeitar (diálogo com motivo);
   - estados de carregamento, erro e vazio.
   O detalhe do prestador ganha o status e o link.
6. **Rota e navegação** do admin.
7. **Testes** a cada passo (ver seção 7) e validação final.

## 6. Impactos

- **Busca e perfil**: só uma informação a mais (`verified`); nenhum filtro muda (o filtro "verificados"
  é da spec 003).
- **Dados no navegador**: a base é recriada (versão 7) e alterações locais de demonstração se perdem,
  como nas versões anteriores.
- **Bundle**: a página do admin é carregada sob demanda (`lazyPage`); o selo é pequeno.
- **Acessibilidade**: o selo tem texto. As ações do admin ficam em botões com o nome do prestador no
  nome acessível (ex.: "Aprovar Carlos Mendes").
- **Testes existentes**: podem precisar de ajuste onde contam badges do card ou do perfil.

## 7. Estratégia de testes

| Critério | Teste | Tipo |
| --- | --- | --- |
| CA-01 | `services/verificationService.test.ts`: "envia o pedido e o status passa a em análise"; `ProviderOverview.test.tsx`: fluxo de solicitar | serviço + página |
| CA-02 | `AdminVerifications.test.tsx`: "aprovar mostra o selo no perfil público" | página (integração) |
| CA-03 | `verificationService.test.ts` (motivo curto recusado) + `AdminVerifications.test.tsx` (mensagem no diálogo) | serviço + página |
| CA-04 | `ProviderOverview.test.tsx`: "mostra o motivo da rejeição e permite solicitar de novo" | página |
| CA-05 | `ProfessionalProfile.test.tsx`: o documento do prestador não aparece no `document.body` | página |
| CA-06 | `verificationService.test.ts`: aprovar/rejeitar como prestador lança `AuthorizationError`; `updateMyProviderAccount({ verification })` não altera o status | serviço |
| CA-07 | `providerAccountService.test.ts` (regra) + `ProviderProfileEdit.test.tsx` (aviso antes de salvar) | serviço + página |

Validação final: `npm run lint`, `npm run test` e `npm run build`.

## 8. Riscos

- **Selo usado como garantia absoluta**: o texto de ajuda da página do admin e do painel explica que a
  verificação confere os dados cadastrais, não a qualidade do serviço.
- **Admin edita a identidade de um perfil verificado** e o selo continua: comportamento intencional
  (RN-03). Fica documentado na spec.
- **Contagens fixas nos testes existentes de badges**: ajustar com base na base simulada, não em números fixos.
