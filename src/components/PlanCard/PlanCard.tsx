import type { ReactNode } from 'react'
import type { SubscriptionPlan } from '../../interfaces/SubscriptionInterface'
import { formatCurrency } from '../../utils/format'
import { Icon } from '../Icon'
import styles from './PlanCard.module.scss'

interface PlanCardProps {
  plan: SubscriptionPlan
  /** Selo acima do nome (ex.: "Seu plano"). */
  badge?: ReactNode
  /** Botão de ação (ex.: "Assinar agora"). */
  action?: ReactNode
  /** Texto pequeno abaixo da ação. */
  footnote?: ReactNode
}

const INTERVAL_LABEL: Record<SubscriptionPlan['interval'], string> = { month: 'mês' }

/** Cartão do plano de assinatura com preço e benefícios. */
export function PlanCard({ plan, badge, action, footnote }: PlanCardProps) {
  const [whole, cents] = formatCurrency(plan.priceCents).split(',')
  return (
    <article className={styles.card} aria-labelledby={`plan-${plan.id}`}>
      {badge && <div className={styles.badge}>{badge}</div>}
      <h2 id={`plan-${plan.id}`} className={styles.name}>
        {plan.name}
      </h2>
      <p className={styles.price}>
        <span className={styles.amount}>
          {whole}
          <small>,{cents}</small>
        </span>
        <span className={styles.interval}>/ {INTERVAL_LABEL[plan.interval]}</span>
      </p>
      <p className={styles.renewal}>Renovação mensal. Cancele quando quiser.</p>
      <ul className={styles.benefits}>
        {plan.benefits.map((benefit) => (
          <li key={benefit}>
            <span className={styles.check}>
              <Icon name="check" size={14} strokeWidth={2.8} />
            </span>
            {benefit}
          </li>
        ))}
      </ul>
      {action && <div className={styles.action}>{action}</div>}
      {footnote && <p className={styles.footnote}>{footnote}</p>}
    </article>
  )
}
