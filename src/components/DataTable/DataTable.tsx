import type { ReactNode } from 'react'
import styles from './DataTable.module.scss'

export interface DataTableColumn<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  /** Alinhamento do conteúdo (ações costumam ficar à direita). */
  align?: 'start' | 'end'
  /** Coluna principal: no celular, vira o título do cartão. */
  primary?: boolean
}

interface DataTableProps<T> {
  /** Descrição da tabela para leitores de tela. */
  caption: string
  columns: DataTableColumn<T>[]
  rows: T[]
  getRowKey: (row: T) => string
  /** Conteúdo exibido quando não há linhas. */
  empty?: ReactNode
}

/** Tabela responsiva: no celular, cada linha vira um cartão com rótulos. */
export function DataTable<T>({ caption, columns, rows, getRowKey, empty }: DataTableProps<T>) {
  if (rows.length === 0 && empty) return <>{empty}</>

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={column.align === 'end' ? styles.end : undefined}>
                {column.header || <span className="visually-hidden">Ações</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowKey(row)}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  data-label={column.primary ? undefined : column.header || undefined}
                  className={[column.align === 'end' && styles.end, column.primary && styles.primary]
                    .filter(Boolean)
                    .join(' ') || undefined}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
