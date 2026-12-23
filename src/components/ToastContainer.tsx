import React from 'react';
import {AlertCircle, CheckCircle2, Info, X} from 'lucide-react';
import type {ToastItem} from '../types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({toasts, onDismiss}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed left-1/2 -translate-x-1/2 z-[70] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
      style={{bottom: 'calc(5.25rem + env(safe-area-inset-bottom, 0px))'}}
    >
      {toasts.map((toast) => {
        const iconClass =
          toast.tone === 'emerald'
            ? 'text-emerald-600 dark:text-emerald-400'
            : toast.tone === 'amber'
              ? 'text-amber-500 dark:text-amber-400'
              : toast.tone === 'rose'
                ? 'text-rose-500'
                : 'text-[var(--text-secondary)]';

        const Icon =
          toast.tone === 'emerald'
            ? CheckCircle2
            : toast.tone === 'rose' || toast.tone === 'amber'
              ? AlertCircle
              : Info;

        return (
          <div
            key={toast.id}
            role="status"
            className="glass-toast anim-toast-in pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl text-sm font-medium text-[var(--text)]"
          >
            <Icon className={`w-4 h-4 shrink-0 ${iconClass}`} />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Fermer"
              className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
