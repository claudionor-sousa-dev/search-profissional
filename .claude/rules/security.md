# Segurança e dados pessoais

- O controle de acesso no frontend (`ProtectedRoute`, `hasPermission`) só organiza a navegação. Toda
  operação privada também verifica permissão no serviço (ver `services-and-mocks.md`).
- Perfil público: nunca expor CPF/CNPJ, e-mail, dados de assinatura e pagamento, nem documentos de
  verificação.
- Não usar `dangerouslySetInnerHTML`. Textos de usuários são renderizados como texto pelo React.
- URLs montadas a partir de dados (WhatsApp, `tel:`) passam pelos utilitários existentes
  (`utils/whatsapp.ts`, `utils/format.ts`), que normalizam os números.
- Links externos com `rel="noopener noreferrer"` (use `ButtonAnchor`).
- Senhas: só o hash é guardado (`utils/crypto.ts`). Nunca registrar senhas ou tokens em logs, toasts ou
  na base simulada.
- Não adicionar chaves, tokens ou credenciais ao repositório. Configurações sensíveis futuras vão em
  `.env.local` (já ignorado pelo `.gitignore` via `*.local`).
- Dados de demonstração (`config/demoAccounts.ts`, seeds) são fictícios e só para uso local.
- Uploads de imagem passam pelo `ImageUploader` (tipos aceitos) e são redimensionados por
  `utils/image.ts` antes de salvar. Não aceitar outros formatos sem revisar esse fluxo.
