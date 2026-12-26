import type { ComponentType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface SectionCardProps {
  /** Icône lucide affichée en or avant le titre. */
  icon?: ComponentType<{ className?: string }>;
  /** Titre de la section. */
  title: string;
  /** Aide contextuelle affichée à côté du titre (desktop uniquement). */
  hint?: string;
  /** Zone d'action libre (boutons) alignée à droite. */
  action?: ReactNode;
  /** Compteur affiché dans une pill neutre. */
  count?: string | number;
  children: ReactNode;
  className?: string;
}

/** Carte de section admin : en-tête (icône, titre, hint, compteur, action) + contenu. */
export function SectionCard({
  icon: Icon,
  title,
  hint,
  action,
  count,
  children,
  className,
}: SectionCardProps) {
  return (
    <section
      className={cn(
        'overflow-hidden rounded-2xl border border-white/[0.06] bg-slate-900/60 backdrop-blur',
        className,
      )}
    >
      <header className="flex flex-col gap-3 border-b border-white/[0.06] bg-white/[0.03] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          {Icon && <Icon className="h-4 w-4 text-[#cda434]" />}
          <h3 className="text-sm font-semibold tracking-wide text-slate-100">{title}</h3>
          {hint && (
            <span className="hidden text-xs text-slate-500 sm:inline"> — {hint}</span>
          )}
        </div>
        {(count !== undefined || action) && (
          <div className="flex items-center gap-3">
            {count !== undefined && (
              <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-medium text-slate-400">
                {count}
              </span>
            )}
            {action}
          </div>
        )}
      </header>
      {children}
    </section>
  );
}
