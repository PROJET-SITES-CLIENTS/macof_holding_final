import { useEffect } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Tailles disponibles pour la modale. */
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

/** Map taille → largeur maximale du panneau. */
const sizeMap: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
};

export interface ModalProps {
  /** Contrôle l'affichage de la modale. */
  open: boolean;
  /** Appelé à la fermeture (Escape, croix, clic sur l'overlay). */
  onClose: () => void;
  /** Titre affiché dans l'en-tête (sert aussi d'aria-label). */
  title: string;
  /** Icône lucide affichée en or avant le titre. */
  icon?: ComponentType<{ className?: string }>;
  /** Taille du panneau (défaut : 'md'). */
  size?: ModalSize;
  /** Barre d'actions optionnelle en bas. */
  footer?: ReactNode;
  children: ReactNode;
  /** Fermeture au clic sur l'overlay (défaut : true). */
  closeOnBackdrop?: boolean;
}

/** Modale nuit (portail) : overlay flouté, Escape, scroll verrouillé, footer optionnel. */
export function Modal({
  open,
  onClose,
  title,
  icon: Icon,
  size = 'md',
  footer,
  children,
  closeOnBackdrop = true,
}: ModalProps) {
  // Escape + verrouillage du scroll pendant l'ouverture
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="modal-enter fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0e1626] shadow-modal',
          sizeMap[size],
        )}
      >
        {/* En-tête */}
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.06] px-6 py-5">
          <h3 className="flex items-center gap-2.5 text-lg font-semibold text-slate-100">
            {Icon && <Icon className="h-5 w-5 text-[#cda434]" />}
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Corps scrollable */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-thin px-6 py-6">
          {children}
        </div>

        {/* Footer optionnel */}
        {footer && (
          <footer className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-white/[0.06] px-6 py-5">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
