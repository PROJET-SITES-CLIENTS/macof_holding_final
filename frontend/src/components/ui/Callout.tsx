import { AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Tonalités de l'encart. */
export type CalloutTone = 'info' | 'warning' | 'danger' | 'success';

/** Map tonalité → couleurs de l'encart. */
const toneMap: Record<CalloutTone, string> = {
  info: 'border-sky-500/20 bg-sky-500/[0.06] text-sky-300/90',
  warning: 'border-amber-500/20 bg-amber-500/10 text-amber-300',
  danger: 'border-red-500/20 bg-red-500/10 text-red-300',
  success: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300',
};

export interface CalloutProps {
  /** Tonalité de l'encart (défaut : 'info'). */
  tone?: CalloutTone;
  /** Titre en gras. */
  title: string;
  /** Texte complémentaire optionnel. */
  children?: ReactNode;
  className?: string;
}

/** Encart d'information / avertissement avec icône AlertCircle. */
export function Callout({ tone = 'info', title, children, className }: CalloutProps) {
  return (
    <div
      role="note"
      className={cn('flex items-start gap-3 rounded-2xl border p-5', toneMap[tone], className)}
    >
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
      <div>
        <p className="text-sm font-medium">{title}</p>
        {children && <div className="mt-0.5 text-xs leading-relaxed opacity-80">{children}</div>}
      </div>
    </div>
  );
}
