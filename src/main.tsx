import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

declare global {
  interface Window {
    __SAVEWISH_MOUNTED__?: boolean;
  }
}

class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  {error: Error | null}
> {
  state: {error: Error | null} = {error: null};

  static getDerivedStateFromError(error: Error) {
    return {error};
  }

  render() {
    if (this.state.error) {
      return (
        <div
          className="min-h-[100dvh] flex items-center justify-center p-6"
          style={{backgroundColor: 'var(--bg)', color: 'var(--text)'}}
        >
          <div className="glass-modal max-w-md w-full rounded-3xl p-6 space-y-3">
            <h1 className="font-display text-lg font-bold">
              Une erreur est survenue
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Essayez de recharger la page ou de vider le cache du navigateur.
            </p>
            <p className="font-mono-tab text-xs rounded-xl bg-rose-500/12 text-rose-500 p-3 break-words">
              {this.state.error.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-10 px-4 rounded-xl bg-[#22C55E] text-white text-sm font-semibold"
            >
              Recharger
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

window.__SAVEWISH_MOUNTED__ = true;

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
