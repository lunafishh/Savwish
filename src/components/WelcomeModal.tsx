import React, {useState} from 'react';
import type {I18nDict} from '../lib/i18n';

interface WelcomeModalProps {
  open: boolean;
  dict: I18nDict;
  onComplete: (username: string) => void;
  onSkip: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({
  open,
  dict,
  onComplete,
  onSkip,
}) => {
  const [username, setUsername] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) return;
    onComplete(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 backdrop-blur-md anim-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
    >
      <div className="glass-modal anim-modal-in w-full max-w-md rounded-3xl p-6 sm:p-8 text-center">
        <img
          src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
          alt="Savewish"
          className="w-16 h-16 rounded-2xl mx-auto mb-5 shadow-lg"
        />

        <h2
          id="welcome-modal-title"
          className="font-display text-2xl font-extrabold tracking-tight text-[var(--text)]"
        >
          {dict.welcomeTitle}
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {dict.welcomeSub}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left">
          <div>
            <label
              htmlFor="welcome-username"
              className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
            >
              {dict.enterUsernameLabel}
            </label>
            <input
              id="welcome-username"
              type="text"
              required
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={dict.usernamePlaceholder}
              className="luna-input w-full h-11 rounded-xl px-4 text-sm font-semibold"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold transition-transform active:scale-[0.98]"
          >
            {dict.startBtn}
          </button>
        </form>

        <button
          type="button"
          onClick={onSkip}
          className="mt-4 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
        >
          {dict.skipBtn}
        </button>

        <p className="mt-5 font-mono-tab text-[11px] text-[var(--text-secondary)] opacity-75">
          v0.1 • made by lunafish
        </p>
      </div>
    </div>
  );
};
