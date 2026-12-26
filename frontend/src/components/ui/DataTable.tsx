import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Cellule standard de tableau (texte sur une seule ligne). */
export const td = 'px-6 py-4 whitespace-nowrap';

/** Cellule de tableau avec retour à la ligne autorisé. */
export const tdWrap = 'px-6 py-4';

export interface DataTableColumn {
  /** Clé unique de la colonne. */
  key: string;
  /** Libellé d'en-tête. */
  label: string;
  /** Alignement du contenu (défaut : gauche). */
  align?: 'left' | 'right';
  /** Classes additionnelles sur le th. */
  className?: string;
}

export interface DataTableProps<T> {
  /** Définition des colonnes. */
  columns: DataTableColumn[];
  /** Lignes de données. */
  rows: T[];
  /** Clé stable de chaque ligne. */
  keyOf: (row: T) => string | number;
  /** Rendu des cellules d'une ligne (une série de <td>). */
  renderRow: (row: T) => ReactNode;
  /** Contenu affiché quand il n'y a aucune ligne (ex. <EmptyState />). */
  empty?: ReactNode;
  className?: string;
}

/** Table admin générique : en-têtes stylés, lignes hover, état vide intégré. */
export function DataTable<T>({
  columns,
  rows,
  keyOf,
  renderRow,
  empty,
  className,
}: DataTableProps<T>) {
  return (
    <div className={cn('overflow-x-auto scroll-thin', className)}>
      <table className="w-full text-left text-sm">
        <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-slate-500">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  'px-6 py-3.5 font-medium',
                  col.align === 'right' && 'text-right',
                  col.className,
                )}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-16">
                {empty ?? (
                  <p className="text-center text-sm text-slate-500">Aucune donnée à afficher</p>
                )}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={keyOf(row)}
                className="border-b border-white/[0.04] transition-colors duration-150 last:border-0 hover:bg-white/[0.02]"
              >
                {renderRow(row)}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
