import React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Thème de l'input : 'dark' (nuit, défaut) ou 'light' (site public clair). */
  variant?: 'dark' | 'light';
}

/** Thème nuit par défaut (bordure blanche translucide, focus or MACOF). */
const darkClasses =
  'h-12 w-full rounded-xl border border-white/10 bg-slate-900/60 px-4 text-sm text-slate-200 placeholder:text-slate-500 transition focus:border-[#cda434]/50 focus:outline-none focus:ring-2 focus:ring-[#cda434]/30';

/** Thème clair (site public), focus rouge MACOF. */
const lightClasses =
  'h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-[#b8142b] focus:outline-none focus:ring-2 focus:ring-[#b8142b]/30';

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, variant = 'dark', ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:cursor-not-allowed disabled:opacity-50',
          variant === 'dark' ? darkClasses : lightClasses,
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
