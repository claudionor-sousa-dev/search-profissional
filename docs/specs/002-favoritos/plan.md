# 002 — Favoritos · Plano técnico

| Campo | Valor |
| --- | --- |
| Spec | [spec.md](spec.md) |
| Status | Concluído |
| Atualizado em | 2026-12-10 |

## 1. Análise técnica

O que já existe e será reaproveitado:

- **Persistência no navegador com sincronização entre abas**: o tema usa exatamente esse padrão.
  `utils/theme.ts` faz a leitura e escrita no `localStorage` e dispara um evento próprio;
  `hooks/useTheme.ts` usa `useSyncExternalStore` e escuta o evento `storage`. Os favoritos seguem
  o mesmo desenho.
- **Perfis públicos**: `professionalService.activeProfessionals()` já filtra perfis ativos e com
  assinatura ou teste válidos (`canPublishProfile`). Uma nova função pública reaproveita esse filtro.
- **Interface**:
  - `ProfessionalCard`, com link que cobre o card inteiro (`.link::after`), e `ProfessionalGrid`;
  - `StatusMessage`, `LoadingState`, `ButtonLink`, `PageHeader`;
  - `Header`: a área `actions` (tema + menu) fica visível também no mobile.
- **Rotas públicas**: dentro do `<Layout />` em `AppRoutes`, ao lado de `buscar` e `profissional/:slug`.

Lacunas: não há ícone de coração (`Icon`), store de favoritos, botão nem página.

## 2. Arquitetura envolvida

Botão / cabeçalho / página → hook `useFavorites` → `utils/favorites.ts` (`localStorage`).
A página consulta `professionalService.getProfessionalsByIds`.

Decisões:
- **Favoritos fora da base simulada**: chave própria `achei-favorites` no `localStorage` (RN-02).
  Quando houver conta de cliente, a mesma interface do hook poderá sincronizar com a API.
  *Descartado*: guardar na `MockDatabase`, que é a base "do servidor", não do visitante.
- **Só os ids, do mais recente para o mais antigo**, com limite de 100. O perfil é sempre lido
  atualizado do serviço; nada de dado pessoal fica salvo.
- **Limpeza ao abrir a página (RN-03)**: ids que o serviço não devolve (perfil desativado ou excluído)
  são removidos da lista salva, para o contador não mostrar mais itens do que a página.
  *Trade-off*: um perfil que volte a ficar público precisará ser salvo de novo.
- **Um único `FavoriteButton`** com duas aparências: só ícone no card, ícone + texto no perfil.
  No card, o botão fica acima do link que cobre o card (`position: relative; z-index`).

## 3. Modelo de dados

Sem mudanças na `MockDatabase` (sem nova `DATABASE_VERSION`).

- `utils/favorites.ts`:
  - `FAVORITES_STORAGE_KEY = 'achei-favorites'`, `FAVORITES_LIMIT = 100`;
  - `getFavoriteIds(): readonly string[]` (lê e valida um `unknown`, guarda em cache pela string
    bruta, para o `useSyncExternalStore` receber sempre a mesma referência);
  - `toggleFavorite(id)`, `removeFavorites(ids)`;
  - `FAVORITES_CHANGE_EVENT`.
- `professionalService.getProfessionalsByIds(ids)`: perfis públicos na ordem recebida.
- **Backend futuro**: `GET /professionals?ids=…` (público) e, com conta de cliente, `GET/PUT /me/favorites`.

## 4. Arquivos afetados

| Ação | Arquivo | Motivo |
| --- | --- | --- |
| Criar | `src/utils/favorites.ts` | Leitura e escrita no navegador, validação e evento de mudança |
| Criar | `src/hooks/useFavorites.ts` | `ids`, `count`, `isFavorite`, `toggle`, `remove`, sincronizado entre abas |
| Criar | `src/components/FavoriteButton/` | Botão com `aria-pressed` e nome acessível com o nome do profissional |
| Criar | `src/components/FavoritesLink/` | Coração com contador no cabeçalho |
| Criar | `src/pages/Favorites/` | Lista, estados de carregamento, erro e vazio, limpeza de indisponíveis |
| Alterar | `src/components/Icon/Icon.tsx` | Ícone `heart` (contorno e preenchido) |
| Alterar | `src/services/professionalService.ts` | `getProfessionalsByIds` |
| Alterar | `src/components/ProfessionalCard/` | Botão no canto do card |
| Alterar | `src/pages/ProfessionalProfile/ProfessionalProfileContent.tsx` (+ scss) | Botão "Salvar" no topo do perfil (não na pré-visualização do prestador) |
| Alterar | `src/components/Header/Header.tsx` (+ scss) | `FavoritesLink` na área de ações |
| Alterar | `src/config/app.ts`, `src/routes/AppRoutes/AppRoutes.tsx` | Rota pública `/favoritos` |

## 5. Estratégia de implementação

1. **Store e hook**: `utils/favorites.ts` e `useFavorites`, testados isoladamente.
2. **Serviço**: `getProfessionalsByIds`.
3. **Ícone e botão**: `heart` no `Icon` e `FavoriteButton`.
4. **Integração**:
   - botão no `ProfessionalCard`, que já aparece na busca, na home e na própria página de favoritos;
   - botão no perfil, desligado na pré-visualização com a mesma prop que desliga o orçamento.
5. **Cabeçalho e página**: `FavoritesLink`, a página `Favorites` e a rota.
6. **Testes** a cada passo e validação final.

## 6. Impactos

- **Cabeçalho**: um ícone a mais na área de ações; conferir o layout em 360px.
- **Card**: um botão no canto superior direito, sem quebrar o card clicável, que continua com um único link.
- **Testes existentes**: cards e perfil ganham um botão a mais; consultas por `getAllByRole('button')`
  podem mudar de contagem.
- **Bundle**: a página é carregada sob demanda; botão e hook são pequenos.
- **Privacidade**: só ids de perfis públicos no navegador do visitante.

## 7. Estratégia de testes

| Critério | Teste | Tipo |
| --- | --- | --- |
| CA-01 | `pages/Favorites/Favorites.test.tsx`: "favorita na busca e o profissional aparece na lista" | integração |
| CA-02 | `utils/favorites.test.ts`: persiste no `localStorage`; `Favorites.test.tsx`: abre a página com favoritos salvos | util + página |
| CA-03 | `Favorites.test.tsx`: estado vazio com link para a busca | página |
| CA-04 | `Favorites.test.tsx`: perfil desativado não aparece e o contador diminui | página |
| CA-05 | `ProfessionalProfile.test.tsx`: salvar no perfil atualiza o botão e o contador | página |
| RNF-01 | `FavoriteButton.test.tsx`: `aria-pressed` e nome acessível | componente |
| RNF-02 | `hooks/useFavorites.test.tsx`: atualiza com o evento `storage` de outra aba | hook |

Validação final: `npm run lint`, `npm run test`, `npm run build`.

## 8. Riscos

- **Clique no botão abrir o perfil** (link que cobre o card): o teste de integração clica no botão e
  confere que a rota não mudou.
- **`localStorage` indisponível** (navegação privada restrita): o hook funciona só em memória, sem erro.
- **Dados corrompidos** no `localStorage`: a leitura valida e descarta o que não for lista de strings.
