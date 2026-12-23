import React, {useEffect, useState} from 'react';
import {X} from 'lucide-react';
import type {I18nDict} from '../lib/i18n';
import type {PullStatus} from '../types';

interface AddPullModalProps {
  open: boolean;
  dict: I18nDict;
  onClose: () => void;
  onSave: (entry: {
    charName: string;
    date: string;
    pity: number;
    status: PullStatus;
  }) => void;
}

export const AddPullModal: React.FC<AddPullModalProps> = ({
  open,
  dict,
  onClose,
  onSave,
}) => {
  const [charName, setCharName] = useState('');
  const [date, setDate] = useState('');
  const [pity, setPity] = useState('75');
  const [status, setStatus] = useState<PullStatus>('won');

  useEffect(() => {
    if (open) {
      setCharName('');
      setDate(new Date().toISOString().split('T')[0]);
      setPity('75');
      setStatus('won');
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = charName.trim();
    if (!trimmed || !date) return;
    const parsedPity = Math.max(1, Math.min(90, parseInt(pity, 10) || 75));
    onSave({charName: trimmed, date, pity: parsedPity, status});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/45 backdrop-blur-md anim-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-pull-title"
      onClick={onClose}
    >
      <div
        className="glass-modal anim-modal-in w-full max-w-md rounded-3xl p-6 max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2
            id="add-pull-title"
            className="font-display text-lg font-bold text-[var(--text)]"
          >
            {dict.addPullModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.closeBtn}
            className="w-9 h-9 rounded-xl glass-chip-btn flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="pull-char-name"
              className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
            >
              {dict.charNameLabel}
            </label>
            <input
              id="pull-char-name"
              type="text"
              required
              autoFocus
              value={charName}
              onChange={(e) => setCharName(e.target.value)}
              placeholder={dict.charNamePlaceholder}
              className="luna-input w-full h-11 rounded-xl px-3.5 text-sm font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="pull-date"
                className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
              >
                {dict.pullDateLabel}
              </label>
              <input
                id="pull-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="luna-input font-mono-tab w-full h-11 rounded-xl px-3.5 text-sm font-medium"
              />
            </div>

            <div>
              <label
                htmlFor="pull-pity"
                className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
              >
                {dict.pityAtPullLabel}
              </label>
              <input
                id="pull-pity"
                type="number"
                min={1}
                max={90}
                required
                value={pity}
                onChange={(e) => setPity(e.target.value)}
                className="luna-input font-mono-tab w-full h-11 rounded-xl px-3.5 text-sm font-semibold"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="pull-status"
              className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
            >
              {dict.statusLabel}
            </label>
            <select
              id="pull-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as PullStatus)}
              className="luna-input w-full h-11 rounded-xl px-3.5 text-sm font-medium"
            >
              <option value="won" className="bg-white text-slate-900 dark:bg-[#0B0F17] dark:text-[#F1F5F9]">
                {dict.optWon}
              </option>
              <option value="lost" className="bg-white text-slate-900 dark:bg-[#0B0F17] dark:text-[#F1F5F9]">
                {dict.optLost}
              </option>
              <option value="guaranteed" className="bg-white text-slate-900 dark:bg-[#0B0F17] dark:text-[#F1F5F9]">
                {dict.optGuaranteed}
              </option>
              <option value="standard" className="bg-white text-slate-900 dark:bg-[#0B0F17] dark:text-[#F1F5F9]">
                {dict.optStandard}
              </option>
              <option value="unknown" className="bg-white text-slate-900 dark:bg-[#0B0F17] dark:text-[#F1F5F9]">
                {dict.optUnknown}
              </option>
            </select>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="glass-chip-btn h-10 px-4 rounded-xl text-sm font-semibold text-[var(--text)]"
            >
              {dict.cancelBtn}
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold transition-transform active:scale-[0.97]"
            >
              {dict.saveBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
