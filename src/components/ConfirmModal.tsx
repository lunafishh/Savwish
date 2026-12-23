import React from 'react';
import {AlertTriangle, X} from 'lucide-react';
import type {ConfirmOptions} from '../types';

interface ConfirmModalProps {
  options: ConfirmOptions | null;
  defaultConfirmLabel: string;
  defaultCancelLabel: string;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  options,
  defaultConfirmLabel,
  defaultCancelLabel,
  onClose,
}) => {
  if (!options) return null;

  const isDestructive = Boolean(options.destructive);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/45 backdrop-blur-md anim-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onClose}
    >
      <div
        className="glass-modal anim-modal-in w-full max-w-sm rounded-3xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            {isDestructive && (
              <div className="w-9 h-9 rounded-xl bg-rose-500/12 flex items-center justify-center text-rose-500 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
            )}
            <h2
              id="confirm-modal-title"
              className="font-display text-lg font-bold text-[var(--text)] leading-tight"
            >
              {options.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={options.cancelLabel || defaultCancelLabel}
            className="w-8 h-8 rounded-xl glass-chip-btn flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
          {options.message}
        </p>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="glass-chip-btn h-10 px-4 rounded-xl text-sm font-semibold text-[var(--text)] whitespace-nowrap"
          >
            {options.cancelLabel || defaultCancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              options.onConfirm();
              onClose();
            }}
            className={`h-10 px-4 rounded-xl text-sm font-semibold text-white whitespace-nowrap transition-transform active:scale-[0.97] ${
              isDestructive
                ? 'bg-rose-500 hover:bg-rose-600'
                : 'bg-[#22C55E] hover:bg-[#16A34A]'
            }`}
          >
            {options.confirmLabel || defaultConfirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
