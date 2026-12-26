import type { ComponentType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  /** Icône lucide dans le cercle. */
  icon: ComponentType<{ className?: string }>;
  /** Titre court. */
  title: string;
  /** Explication complémentaire. */
  hint?: string;
  /** Action principale (bouton). */
  action?: ReactNode;
  className?: string;
}

/** État vide centré : cercle icône + titre + hint + action optionnelle. */
export function EmptyState({ icon: Icon, title, hint, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'mx-auto flex max-w-xs flex-col items-center py-2 text-center',
        className,
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.04] ring-1 ring-white/[0.08]">
        <Icon className="h-6 w-6 text-slate-500" />
      </div>
      <p className="mt-4 text-sm font-medium text-slate-300">{title}</p>
      {hint && <p className="mt-1 text-xs leading-relaxed text-slate-500">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
