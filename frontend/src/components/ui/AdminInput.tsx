import { useRef } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Champ texte standard du thème nuit (input, select, textarea…). */
export const inputClass =
  'w-full rounded-xl border border-white/10 bg-slate-900/60 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-500 transition focus:border-[#cda434]/50 focus:outline-none focus:ring-2 focus:ring-[#cda434]/30 disabled:cursor-not-allowed disabled:opacity-50';

/** Label de formulaire admin (petites capitales). */
export const labelClass =
  'mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400';

/** Bouton fantôme secondaire (annulation, actions discrètes). */
export const btnGhost =
  'rounded-xl px-5 py-2.5 text-sm font-medium text-slate-300 transition-colors duration-150 hover:bg-white/[0.1] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40';

export interface FieldProps {
  /** Libellé du champ. */
  label: string;
  /** Aide affichée sous le champ. */
  hint?: string;
  /** Ajoute « * » au label. */
  required?: boolean;
  /** Le contrôle de formulaire. */
  children: ReactNode;
  className?: string;
}

/** Groupe de formulaire : label + contrôle + hint optionnel. */
export function Field({ label, hint, required, children, className }: FieldProps) {
  return (
    <div className={className}>
      <label className={labelClass}>
        {label}
        {required && <span className="text-[#cda434]"> *</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export interface FileInputProps {
  /** Texte de la zone de dépôt (défaut : « Choisir un fichier »). */
  label?: string;
  /** Attribut accept natif (ex. « image/* »). */
  accept?: string;
  /** Callback de changement de fichier. */
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  /** Aide affichée sous le libellé. */
  hint?: string;
}

/** Zone de sélection de fichier (input masqué + zone cliquable en pointillés). */
export function FileInput({ label = 'Choisir un fichier', accept, onChange, hint }: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={onChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          'flex h-24 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] text-slate-500 transition',
          'hover:border-[#cda434]/40 hover:bg-[#cda434]/5 hover:text-[#e0b83d]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40',
        )}
      >
        <span className="text-sm">{label}</span>
        {hint && <span className="text-[10px] text-slate-600">{hint}</span>}
      </button>
    </div>
  );
}
