import { useCallback, useState } from 'react'
import { Button } from '../../../components/Button'
import { ColumnChart, type ColumnChartPoint } from '../../../components/ColumnChart'
import { LoadingState } from '../../../components/LoadingState'
import { PageHeader } from '../../../components/PageHeader'
import { SectionCard } from '../../../components/SectionCard'
import { SegmentedControl } from '../../../components/SegmentedControl'
import { StatCard } from '../../../components/StatCard'
import { StatusMessage } from '../../../components/StatusMessage'
import {
  DEFAULT_PERFORMANCE_PERIOD,
  getPerformancePeriodOption,
  PERFORMANCE_PERIOD_OPTIONS,
} from '../../../config/performanceOptions'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useRemoteData } from '../../../hooks/useRemoteData'
import type { PerformancePeriod, PerformancePoint, PerformanceReport } from '../../../interfaces/PerformanceInterface'
import { getErrorMessage } from '../../../services/errors'
import { getMyPerformance } from '../../../services/performanceService'
import {
  formatCount,
  formatPointLabel,
  formatPointTitle,
  formatResponseHours,
  formatResponseRate,
  getTrend,
} from '../../../utils/performance'
import styles from './ProviderPerformance.module.scss'

/** "+12% em relação aos 30 dias anteriores". */
function describeTrend(current: number, previous: number, comparison: string): string {
  const trend = getTrend(current, previous)
  if (!trend) return 'Sem dados do período anterior para comparar'
  if (trend.direction === 'flat') return `Igual em relação ${comparison}`
  return `${trend.percent > 0 ? '+' : ''}${trend.percent}% em relação ${comparison}`
}

function toChartPoints(
  series: PerformancePoint[],
  granularity: PerformanceReport['granularity'],
  pick: (point: PerformancePoint) => number,
): ColumnChartPoint[] {
  return series.map((point) => ({
    key: point.key,
    label: formatPointLabel(point.key, granularity),
    title: formatPointTitle(point.key, granularity),
    value: pick(point),
  }))
}

function PerformanceContent({ report }: { report: PerformanceReport }) {
  const { totals, previous, granularity, series } = report
  const { comparison } = getPerformancePeriodOption(report.period)
  const hasActivity = totals.views + totals.contacts + totals.quoteRequests > 0

  return (
    <div className={styles.stack}>
      <section aria-label="Indicadores do período" className={styles.stats}>
        <StatCard
          icon="eye"
          label="Visualizações do perfil"
          value={formatCount(totals.views)}
          hint={describeTrend(totals.views, previous.views, comparison)}
        />
        <StatCard
          icon="chat"
          label="Contatos realizados"
          value={formatCount(totals.contacts)}
          hint={`${formatCount(totals.whatsappClicks)} pelo WhatsApp e ${formatCount(totals.phoneClicks)} pelo telefone`}
          tone="success"
        />
        <StatCard
          icon="whatsapp"
          label="Cliques no WhatsApp"
          value={formatCount(totals.whatsappClicks)}
          hint={describeTrend(totals.whatsappClicks, previous.whatsappClicks, comparison)}
          tone="success"
        />
        <StatCard
          icon="receipt"
          label="Solicitações recebidas"
          value={formatCount(totals.quoteRequests)}
          hint={describeTrend(totals.quoteRequests, previous.quoteRequests, comparison)}
          tone="info"
        />
        <StatCard
          icon="check"
          label="Taxa de resposta"
          value={formatResponseRate(totals.responseRate)}
          hint={
            totals.quoteRequests > 0
              ? `${formatCount(totals.respondedRequests)} de ${formatCount(totals.quoteRequests)} solicitações respondidas`
              : 'Nenhuma solicitação no período'
          }
          tone="info"
        />
        <StatCard
          icon="clock"
          label="Tempo médio de resposta"
          value={formatResponseHours(totals.averageResponseHours)}
          hint="Do recebimento até a primeira resposta"
          tone="neutral"
        />
      </section>

      {hasActivity ? (
        <div className={styles.charts}>
          <SectionCard
            title="Visualizações do perfil"
            description={granularity === 'mes' ? 'Total por mês.' : 'Total por dia.'}
          >
            <ColumnChart
              title="Visualizações do perfil no período"
              valueLabel="Visualizações"
              points={toChartPoints(series, granularity, (point) => point.views)}
            />
          </SectionCard>
          <SectionCard
            title="Contatos realizados"
            description={`Cliques no WhatsApp e no telefone, ${granularity === 'mes' ? 'por mês' : 'por dia'}.`}
          >
            <ColumnChart
              title="Contatos realizados no período"
              valueLabel="Contatos"
              points={toChartPoints(series, granularity, (point) => point.contacts)}
            />
          </SectionCard>
        </div>
      ) : (
        <StatusMessage
          icon="chartBar"
          title="Ainda não há dados neste período"
          description="Quando clientes visitarem seu perfil ou entrarem em contato, a evolução aparecerá aqui."
        />
      )}
    </div>
  )
}

export function ProviderPerformance() {
  useDocumentTitle('Desempenho')
  const [period, setPeriod] = useState<PerformancePeriod>(DEFAULT_PERFORMANCE_PERIOD)
  const load = useCallback(() => getMyPerformance(period), [period])
  const { state, data, isRefreshing, reload } = useRemoteData(load, { keepPreviousData: true })

  return (
    <>
      <PageHeader
        title="Desempenho"
        description="Acompanhe quantas pessoas visitam seu perfil, entram em contato e pedem orçamento."
      />

      <div className={styles.toolbar}>
        <SegmentedControl
          legend="Período"
          name="performance-period"
          options={PERFORMANCE_PERIOD_OPTIONS}
          value={period}
          onChange={setPeriod}
        />
        {data && (
          <p className={styles.range} aria-live="polite">
            {isRefreshing
              ? 'Atualizando…'
              : `De ${formatPointTitle(data.startDate, 'dia')} a ${formatPointTitle(data.endDate, 'dia')}`}
          </p>
        )}
      </div>

      {state.status === 'loading' && <LoadingState label="Carregando desempenho…" />}

      {state.status === 'error' && (
        <StatusMessage
          tone="error"
          icon="alert"
          title="Não foi possível carregar o desempenho"
          description={getErrorMessage(state.error)}
          action={<Button variant="secondary" onClick={reload}>Tentar novamente</Button>}
        />
      )}

      {data && (
        <div className={isRefreshing ? styles.refreshing : undefined} aria-busy={isRefreshing}>
          <PerformanceContent report={data} />
        </div>
      )}
    </>
  )
}
