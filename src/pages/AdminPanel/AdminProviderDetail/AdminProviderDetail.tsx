import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../../../components/Avatar'
import { Button, ButtonAnchor, ButtonLink } from '../../../components/Button'
import { CategorySelector } from '../../../components/CategorySelector'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { GalleryManager } from '../../../components/GalleryManager'
import { LoadingState } from '../../../components/LoadingState'
import { PageHeader } from '../../../components/PageHeader'
import { ProfilePhotoEditor } from '../../../components/ProfilePhotoEditor'
import { ProviderProfileForm } from '../../../components/ProviderProfileForm'
import { SectionCard } from '../../../components/SectionCard'
import { ServicesManager } from '../../../components/ServicesManager'
import { StatusBadge } from '../../../components/StatusBadge'
import { StatusMessage } from '../../../components/StatusMessage'
import { Switch } from '../../../components/Switch'
import { ROUTES } from '../../../config/app'
import { VERIFICATION_STATUS } from '../../../config/verificationOptions'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useRemoteData } from '../../../hooks/useRemoteData'
import { showToast } from '../../../hooks/useToast'
import type { ProviderAdminPatch } from '../../../interfaces/ProviderAccountInterface'
import { deleteProvider, getProviderById, updateProvider } from '../../../services/adminProviderService'
import { getAllCategories } from '../../../services/categoryService'
import { getErrorMessage } from '../../../services/errors'
import { formatDate, formatDateTime } from '../../../utils/date'
import { formatProviderType } from '../../../utils/format'
import { ProviderSubscriptionPanel } from './components/ProviderSubscriptionPanel'
import styles from './AdminProviderDetail.module.scss'

const BACK_LINK = { to: ROUTES.admin.providers, label: 'Voltar para prestadores' }

export function AdminProviderDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const loadData = useCallback(async () => {
    const [provider, categories] = await Promise.all([getProviderById(id), getAllCategories()])
    return { provider, categories }
  }, [id])
  const { state, data, reload, setData } = useRemoteData(loadData)
  const [confirm, setConfirm] = useState<'deactivate' | 'delete' | null>(null)
  const [busy, setBusy] = useState(false)

  const provider = data?.provider
  useDocumentTitle(provider ? provider.name : 'Prestador')

  const save = useCallback(
    async (patch: ProviderAdminPatch, successMessage: string) => {
      if (!data?.provider) return false
      try {
        const updated = await updateProvider(data.provider.id, patch)
        setData({ ...data, provider: updated })
        showToast(successMessage)
        return true
      } catch (error) {
        showToast(getErrorMessage(error, 'Não foi possível salvar. Tente novamente.'), 'error')
        return false
      }
    },
    [data, setData],
  )

  async function handleConfirm() {
    if (!provider) return
    setBusy(true)
    if (confirm === 'delete') {
      try {
        await deleteProvider(provider.id)
        showToast(`O cadastro de ${provider.name} foi excluído.`)
        navigate(ROUTES.admin.providers, { replace: true })
      } catch (error) {
        showToast(getErrorMessage(error), 'error')
        setBusy(false)
      }
      return
    }
    if (await save({ active: false }, 'Perfil desativado.')) setConfirm(null)
    setBusy(false)
  }

  if (state.status === 'loading') return <LoadingState label="Carregando cadastro…" />
  if (state.status === 'error') {
    return (
      <StatusMessage
        tone="error"
        icon="alert"
        title="Não foi possível carregar o cadastro"
        description={getErrorMessage(state.error)}
        action={<Button variant="secondary" onClick={reload}>Tentar novamente</Button>}
      />
    )
  }
  if (!data || !provider) {
    return (
      <>
        <PageHeader title="Prestador não encontrado" back={BACK_LINK} />
        <StatusMessage icon="user" title="Este cadastro não existe ou foi excluído." />
      </>
    )
  }

  const categories = data.categories
  const mainCategory = categories.find((category) => category.id === provider.categoryId)
  const verificationStatus = provider.verification.status
  const verificationMeta = VERIFICATION_STATUS[verificationStatus]
  // Pedidos em análise abrem a fila padrão; os analisados, o filtro da situação deles.
  const verificationLink =
    verificationStatus === 'em-analise'
      ? ROUTES.admin.verifications
      : `${ROUTES.admin.verifications}?situacao=${verificationStatus}`

  return (
    <>
      <PageHeader
        back={BACK_LINK}
        title={
          <span className={styles.title}>
            <Avatar name={provider.name} photoUrl={provider.photoUrl ?? undefined} size="md" shape={provider.type === 'empresa' ? 'square' : 'circle'} />
            <span>
              {provider.name}
              <span className={styles.badges}>
                <StatusBadge tone={provider.active ? 'success' : 'neutral'} dot>
                  {provider.active ? 'Ativo' : 'Inativo'}
                </StatusBadge>
                {provider.featured && (
                  <StatusBadge tone="brand" icon="star">
                    Destaque
                  </StatusBadge>
                )}
              </span>
            </span>
          </span>
        }
        actions={
          <>
            {provider.active ? (
              <>
                <ButtonAnchor href={ROUTES.professional(provider.slug)} target="_blank" rel="noopener" variant="secondary" icon="externalLink">
                  Perfil público
                </ButtonAnchor>
                <Button variant="secondary" icon="power" onClick={() => setConfirm('deactivate')}>
                  Desativar
                </Button>
              </>
            ) : (
              <Button icon="power" onClick={() => void save({ active: true }, 'Perfil ativado.')}>
                Ativar perfil
              </Button>
            )}
            <Button variant="danger" icon="trash" onClick={() => setConfirm('delete')}>
              Excluir
            </Button>
          </>
        }
      />

      <div className={styles.layout}>
        <div className={styles.main}>
          <ProviderSubscriptionPanel
            providerId={provider.id}
            providerName={provider.name}
            refreshKey={provider.updatedAt}
            onChange={reload}
          />

          <SectionCard title={provider.type === 'empresa' ? 'Logotipo' : 'Foto de perfil'}>
            <ProfilePhotoEditor
              id="admin-provider-photo"
              name={provider.name}
              type={provider.type}
              photoUrl={provider.photoUrl}
              onChange={(photoUrl) => save({ photoUrl }, photoUrl ? 'Imagem atualizada.' : 'Imagem removida.')}
            />
          </SectionCard>

          <ProviderProfileForm
            key={provider.id}
            account={provider}
            canEditEmail
            onSubmit={(patch) => save(patch, 'Cadastro atualizado.')}
          />

          <SectionCard title="Categorias">
            <CategorySelector
              key={provider.id}
              idPrefix="admin"
              categories={categories}
              categoryId={provider.categoryId}
              additionalCategoryIds={provider.additionalCategoryIds}
              onSave={(categoryId, additionalCategoryIds) => save({ categoryId, additionalCategoryIds }, 'Categorias atualizadas.')}
            />
          </SectionCard>

          <SectionCard title="Serviços oferecidos">
            <ServicesManager
              idPrefix="admin"
              services={provider.services}
              suggestions={mainCategory?.suggestedServices ?? []}
              onSave={(services) => save({ services }, 'Serviços atualizados.')}
            />
          </SectionCard>

          <SectionCard title="Galeria de trabalhos" description="Remova fotos inadequadas ou ajuste as legendas.">
            <GalleryManager
              idPrefix="admin"
              items={provider.gallery}
              placeholderIcon={mainCategory?.icon ?? 'image'}
              onSave={(gallery) => save({ gallery }, 'Galeria atualizada.')}
            />
          </SectionCard>
        </div>

        <aside className={styles.aside}>
          <SectionCard title="Resumo">
            <dl className={styles.summary}>
              <div>
                <dt>Tipo</dt>
                <dd>{formatProviderType(provider.type)}</dd>
              </div>
              <div>
                <dt>{provider.type === 'empresa' ? 'CNPJ' : 'CPF'}</dt>
                <dd>{provider.document}</dd>
              </div>
              <div>
                <dt>Verificação</dt>
                <dd className={styles.verification}>
                  <StatusBadge tone={verificationMeta.tone} icon={verificationMeta.icon}>
                    {verificationMeta.label}
                  </StatusBadge>
                  {verificationStatus !== 'nao-solicitada' && (
                    <Link to={verificationLink}>
                      {verificationStatus === 'em-analise' ? 'Analisar pedido' : 'Ver em Verificações'}
                    </Link>
                  )}
                </dd>
              </div>
              <div>
                <dt>E-mail de acesso</dt>
                <dd>{provider.email}</dd>
              </div>
              <div>
                <dt>Categoria</dt>
                <dd>{mainCategory?.name ?? '—'}</dd>
              </div>
              <div>
                <dt>Cadastrado em</dt>
                <dd>{formatDate(provider.createdAt)}</dd>
              </div>
              <div>
                <dt>Última atualização</dt>
                <dd>{formatDateTime(provider.updatedAt)}</dd>
              </div>
            </dl>
          </SectionCard>
          <SectionCard title="Visibilidade">
            <div className={styles.switches}>
              <Switch
                id="admin-provider-featured"
                label="Destaque na página inicial"
                description="Aparece entre os profissionais em destaque."
                checked={provider.featured}
                onChange={(featured) => void save({ featured }, featured ? 'Prestador destacado.' : 'Destaque removido.')}
              />
            </div>
          </SectionCard>
          <ButtonLink to={ROUTES.admin.users} variant="ghost" icon="users" fullWidth>
            Gerenciar acesso do usuário
          </ButtonLink>
        </aside>
      </div>

      <ConfirmDialog
        open={confirm !== null}
        title={confirm === 'delete' ? 'Excluir cadastro?' : 'Desativar perfil?'}
        description={
          confirm === 'delete' ? (
            <>
              O cadastro de <strong>{provider.name}</strong> e o acesso dele à plataforma serão excluídos permanentemente.
              Esta ação não pode ser desfeita.
            </>
          ) : (
            <>
              O perfil de <strong>{provider.name}</strong> deixará de aparecer para os clientes até ser reativado.
            </>
          )
        }
        confirmLabel={confirm === 'delete' ? 'Excluir cadastro' : 'Desativar perfil'}
        tone="danger"
        busy={busy}
        onConfirm={() => void handleConfirm()}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}
