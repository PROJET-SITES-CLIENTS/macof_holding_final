import { Link } from 'react-router-dom';
import type { ComponentType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Tonalités de la carte statistique. */
export type StatTone = 'gold' | 'blue' | 'emerald' | 'amber';

interface StatToneStyle {
  /** Fond de la tuile icône. */
  tile: string;
  /** Couleur de l'icône. */
  icon: string;
  /** Dégradé du halo d'arrière-plan. */
  glow: string;
}

/** Map tonalité → style { tuile, icône, halo }. */
const toneMap: Record<StatTone, StatToneStyle> = {
  gold: {
    tile: 'bg-gradient-to-br from-[#cda434]/25 to-[#cda434]/5 ring-1 ring-[#cda434]/25',
    icon: 'text-[#e0b83d]',
    glow: 'from-[#cda434]/[0.08]',
  },
  blue: {
    tile: 'bg-gradient-to-br from-blue-500/20 to-blue-500/5 ring-1 ring-blue-500/20',
    icon: 'text-blue-400',
    glow: 'from-blue-500/[0.07]',
  },
  emerald: {
    tile: 'bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 ring-1 ring-emerald-500/20',
    icon: 'text-emerald-400',
    glow: 'from-emerald-500/[0.07]',
  },
  amber: {
    tile: 'bg-gradient-to-br from-amber-500/20 to-amber-500/5 ring-1 ring-amber-500/20',
    icon: 'text-amber-400',
    glow: 'from-amber-500/[0.07]',
  },
};

export interface StatCardProps {
  /** Icône lucide affichée dans la tuile. */
  icon: ComponentType<{ className?: string }>;
  /** Valeur principale (nombre, texte ou JSX). */
  value: ReactNode;
  /** Libellé sous la valeur. */
  label: string;
  /** Tonalité de la carte (défaut : 'gold'). */
  tone?: StatTone;
  /** Si fourni, la carte devient un Link react-router. */
  to?: string;
  /** Clic simple (div cliquable si `to` absent). */
  onClick?: () => void;
  className?: string;
}

/** Carte statistique admin : halo coloré, tuile icône, valeur et libellé. */
export function StatCard({
  icon: Icon,
  value,
  label,
  tone = 'gold',
  to,
  onClick,
  className,
}: StatCardProps) {
  const t = toneMap[tone];
  const classes = cn(
    'group relative block overflow-hidden rounded-2xl border border-white/[0.06] bg-slate-900/60 p-6 backdrop-blur',
    'transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cda434]/30',
    'hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6)]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40',
    !to && onClick && 'w-full cursor-pointer text-left',
    className,
  );

  const content = (
    <>
      {/* Halo décoratif en haut à droite */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br to-transparent blur-2xl',
          t.glow,
        )}
      />
      <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl', t.tile)}>
        <Icon className={cn('h-6 w-6', t.icon)} />
      </div>
      <p className="mt-5 text-3xl font-bold tracking-tight text-slate-100">{value}</p>
      <p className="mt-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
    </>
  );

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <div
      onClick={onClick}
      className={classes}
      {...(onClick ? { role: 'button', tabIndex: 0 } : {})}
    >
      {content}
    </div>
  );
}
