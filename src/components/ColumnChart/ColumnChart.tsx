import { useId, useState } from 'react'
import { getNiceTicks } from '../../utils/chart'
import styles from './ColumnChart.module.scss'

export interface ColumnChartPoint {
  key: string
  /** Rótulo curto do eixo horizontal, ex.: "09/12" ou "dez". */
  label: string
  /** Rótulo completo, usado na dica e na tabela. */
  title: string
  value: number
}

interface ColumnChartProps {
  /** Descreve o gráfico para leitores de tela e dá nome à tabela. */
  title: string
  /** Nome da coluna de valores na tabela, ex.: "Visualizações". */
  valueLabel: string
  points: ColumnChartPoint[]
  formatValue?: (value: number) => string
  /** Quantidade máxima de rótulos no eixo horizontal. */
  maxLabels?: number
}

const defaultFormat = (value: number) => value.toLocaleString('pt-BR')

/** Gráfico de colunas de uma série, feito em CSS, com dica ao passar o mouse e tabela acessível. */
export function ColumnChart({ title, valueLabel, points, formatValue = defaultFormat, maxLabels = 7 }: ColumnChartProps) {
  const [active, setActive] = useState<number | null>(null)
  const [showTable, setShowTable] = useState(false)
  const tableId = useId()

  const ticks = getNiceTicks(Math.max(0, ...points.map((point) => point.value)))
  const top = ticks[ticks.length - 1]
  const labelEvery = Math.max(1, Math.ceil(points.length / maxLabels))
  const activePoint = active === null ? null : points[active]

  return (
    <figure className={styles.chart}>
      <div className={styles.frame} aria-hidden="true">
        <div className={styles.axis}>
          {ticks.map((tick) => (
            <span key={tick} style={{ bottom: `${(tick / top) * 100}%` }}>
              {formatValue(tick)}
            </span>
          ))}
        </div>

        <div className={styles.area} onMouseLeave={() => setActive(null)}>
          <div className={styles.grid}>
            {ticks.map((tick) => (
              <span key={tick} style={{ bottom: `${(tick / top) * 100}%` }} />
            ))}
          </div>

          <div className={styles.columns}>
            {points.map((point, index) => (
              <div
                key={point.key}
                className={[styles.column, active === index ? styles.columnActive : ''].join(' ')}
                onMouseEnter={() => setActive(index)}
              >
                <span className={styles.bar} style={{ height: `${(point.value / top) * 100}%` }} />
              </div>
            ))}
          </div>

          {activePoint && active !== null && (
            <div
              className={styles.tooltip}
              style={{ left: `${((active + 0.5) / points.length) * 100}%` }}
              data-edge={active < points.length / 6 ? 'start' : active >= points.length * (5 / 6) ? 'end' : undefined}
            >
              <span className={styles.tooltipTitle}>{activePoint.title}</span>
              <strong>
                {formatValue(activePoint.value)} {valueLabel.toLowerCase()}
              </strong>
            </div>
          )}
        </div>

        <div className={styles.labels}>
          {points.map((point, index) => (
            <span key={point.key}>
              {/* Contados a partir do ponto mais recente, que sempre tem rótulo. */}
              {(points.length - 1 - index) % labelEvery === 0 ? point.label : ''}
            </span>
          ))}
        </div>
      </div>

      <figcaption className={styles.caption}>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={showTable}
          aria-controls={tableId}
          onClick={() => setShowTable((value) => !value)}
        >
          {showTable ? 'Ocultar tabela' : 'Ver dados em tabela'}
        </button>
      </figcaption>

      <div id={tableId} className={showTable ? styles.tableWrapper : 'visually-hidden'}>
        <table className={styles.table}>
          <caption className="visually-hidden">{title}</caption>
          <thead>
            <tr>
              <th scope="col">Período</th>
              <th scope="col">{valueLabel}</th>
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.key}>
                <th scope="row">{point.title}</th>
                <td>{formatValue(point.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
