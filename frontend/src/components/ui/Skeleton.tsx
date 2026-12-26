import { cn } from '@/lib/utils';

export interface SkeletonProps {
  className?: string;
}

/** Bloc animé de chargement générique. */
export function Skeleton({ className = '' }: SkeletonProps) {
  return <div className={cn('animate-pulse rounded-2xl bg-white/[0.04]', className)} />;
}

export interface SkeletonTableProps {
  /** Nombre de lignes simulées (défaut : 5). */
  rows?: number;
  className?: string;
}

/** Squelette de tableau : barre d'en-tête + lignes de 57 px. */
export function SkeletonTable({ rows = 5, className }: SkeletonTableProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-white/[0.06] bg-slate-900/60',
        className,
      )}
    >
      {/* Barre d'en-tête */}
      <div className="h-10 bg-white/[0.03]" />
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex h-[57px] items-center border-b border-white/[0.04] px-6 last:border-0"
        >
          <Skeleton className="h-3.5 w-1/3 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export interface SkeletonCardsProps {
  /** Nombre de cartes simulées (défaut : 4). */
  count?: number;
  /** Hauteur de chaque carte. */
  className?: string;
  /** Grille responsive (classes de colonnes sm/xl). */
  grid?: string;
}

/** Squelette de grille de cartes statistiques. */
export function SkeletonCards({
  count = 4,
  className = 'h-[118px]',
  grid = 'sm:grid-cols-2 xl:grid-cols-4',
}: SkeletonCardsProps) {
  return (
    <div className={cn('grid grid-cols-1 gap-5', grid)}>
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className={className} />
      ))}
    </div>
  );
}
