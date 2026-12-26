import { cn } from '@/lib/utils';

/** Tonalités disponibles pour les pills de statut (or = accent MACOF). */
export type PillTone =
  | 'gold'
  | 'amber'
  | 'emerald'
  | 'slate'
  | 'sky'
  | 'orange'
  | 'purple'
  | 'red'
  | 'blue';

/** Map tonalité → classes du conteneur + classes du point coloré. */
const toneMap: Record<PillTone, { pill: string; dot: string }> = {
  gold: {
    pill: 'border-[#cda434]/20 bg-[#cda434]/10 text-[#e0b83d]',
    dot: 'bg-[#cda434]',
  },
  amber: {
    pill: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
    dot: 'bg-amber-400',
  },
  emerald: {
    pill: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
    dot: 'bg-emerald-400',
  },
  slate: {
    pill: 'border-slate-500/20 bg-slate-500/10 text-slate-400',
    dot: 'bg-slate-400',
  },
  sky: {
    pill: 'border-sky-500/20 bg-sky-500/10 text-sky-400',
    dot: 'bg-sky-400',
  },
  orange: {
    pill: 'border-orange-500/20 bg-orange-500/10 text-orange-400',
    dot: 'bg-orange-400',
  },
  purple: {
    pill: 'border-purple-500/20 bg-purple-500/10 text-purple-400',
    dot: 'bg-purple-400',
  },
  red: {
    pill: 'border-red-500/20 bg-red-500/10 text-red-400',
    dot: 'bg-red-400',
  },
  blue: {
    pill: 'border-blue-500/20 bg-blue-500/10 text-blue-400',
    dot: 'bg-blue-400',
  },
};

export interface PillProps {
  /** Tonalité de la pill. */
  tone: PillTone;
  /** Texte affiché. */
  label: string;
  /** Affiche le point coloré (défaut : true). */
  dot?: boolean;
  /** Si fourni, la pill devient un bouton cliquable. */
  onClick?: () => void;
  /** Infobulle native. */
  title?: string;
  className?: string;
}

/** Badge pill de statut unifié (span, ou bouton si `onClick`). */
export function Pill({ tone, label, dot = true, onClick, title, className }: PillProps) {
  const t = toneMap[tone];
  const classes = cn(
    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors duration-150',
    t.pill,
    onClick &&
      'cursor-pointer hover:brightness-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40',
    className,
  );

  const content = (
    <>
      {dot && <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', t.dot)} />}
      {label}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} title={title} className={classes}>
        {content}
      </button>
    );
  }

  return (
    <span title={title} className={classes}>
      {content}
    </span>
  );
}
