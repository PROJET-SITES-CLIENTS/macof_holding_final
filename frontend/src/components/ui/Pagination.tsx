import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PaginationProps {
  /** Page courante (commence à 1). */
  page: number;
  /** Nombre total de pages. */
  totalPages: number;
  /** Appelé avec la nouvelle page. */
  onChange: (page: number) => void;
  className?: string;
}

/** Classes communes des boutons de navigation. */
const navBtnClass = cn(
  'inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-300 transition',
  'hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40',
);

/** Barre de pagination « Page X sur Y » avec boutons précédent / suivant. */
export function Pagination({ page, totalPages, onChange, className }: PaginationProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-t border-white/[0.06] px-6 py-4 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <p className="text-sm text-slate-500">
        Page <span className="font-medium text-slate-300">{page}</span> sur{' '}
        <span className="font-medium text-slate-300">{totalPages}</span>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className={navBtnClass}
          aria-label="Page précédente"
        >
          <ChevronLeft className="h-4 w-4" />
          Précédent
        </button>
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          className={navBtnClass}
          aria-label="Page suivante"
        >
          Suivant
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
