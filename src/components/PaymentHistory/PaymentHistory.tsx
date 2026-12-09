import { getPlan } from '../../config/subscription'
import type { Payment, PaymentStatus } from '../../interfaces/PaymentInterface'
import { formatDate, formatDateTime } from '../../utils/date'
import { formatCurrency } from '../../utils/format'
import { DataTable, type DataTableColumn } from '../DataTable'
import { StatusBadge, type BadgeTone } from '../StatusBadge'
import { StatusMessage } from '../StatusMessage'
import styles from './PaymentHistory.module.scss'

const STATUS_META: Record<PaymentStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'Aguardando confirmação', tone: 'brand' },
  approved: { label: 'Aprovado', tone: 'success' },
  refused: { label: 'Recusado', tone: 'danger' },
}

const GATEWAY_LABEL: Record<Payment['gateway'], string> = {
  mock: 'Simulação',
  'mercado-pago': 'Mercado Pago',
  stripe: 'Stripe',
}

interface PaymentHistoryProps {
  payments: Payment[]
  /** Mostra o gateway e a referência da cobrança (visão do administrador). */
  showGateway?: boolean
}

/** Histórico de pagamentos da assinatura. */
export function PaymentHistory({ payments, showGateway = false }: PaymentHistoryProps) {
  const columns: DataTableColumn<Payment>[] = [
    {
      key: 'date',
      header: 'Data',
      primary: true,
      render: (payment) => formatDateTime(payment.createdAt),
    },
    {
      key: 'description',
      header: 'Descrição',
      render: (payment) => (
        <span className={styles.description}>
          {getPlan(payment.planId).name}
          {payment.periodStart && payment.periodEnd && (
            <small>
              {formatDate(payment.periodStart)} a {formatDate(payment.periodEnd)}
            </small>
          )}
        </span>
      ),
    },
    { key: 'amount', header: 'Valor', render: (payment) => formatCurrency(payment.amountCents) },
    ...(showGateway
      ? [
          {
            key: 'gateway',
            header: 'Gateway',
            render: (payment: Payment) => (
              <span className={styles.description}>
                {GATEWAY_LABEL[payment.gateway]}
                <small className={styles.reference}>{payment.gatewayReference}</small>
              </span>
            ),
          },
        ]
      : []),
    {
      key: 'status',
      header: 'Situação',
      align: 'end',
      render: (payment) => (
        <StatusBadge tone={STATUS_META[payment.status].tone} dot>
          {STATUS_META[payment.status].label}
        </StatusBadge>
      ),
    },
  ]

  return (
    <DataTable
      caption="Histórico de pagamentos"
      columns={columns}
      rows={payments}
      getRowKey={(payment) => payment.id}
      empty={
        <StatusMessage
          icon="creditCard"
          title="Nenhum pagamento ainda"
          description="Os pagamentos da assinatura aparecerão aqui, com data, valor e situação."
        />
      }
    />
  )
}
