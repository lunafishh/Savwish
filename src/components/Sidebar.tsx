import React from 'react';
import {Moon, Plus, Settings, Sun, X} from 'lucide-react';
import type {I18nDict} from '../lib/i18n';
import type {AppTheme, AppView, TargetGoal} from '../types';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  theme: AppTheme;
  onToggleTheme: () => void;
  view: AppView;
  onSelectView: (view: AppView) => void;
  targets: TargetGoal[];
  activeTargetId: string;
  onSelectTarget: (id: string) => void;
  onAddTarget: () => void;
  onOpenSettings: () => void;
  dict: I18nDict;
}

export const Sidebar: React.FC<SidebarProps> = ({
  open,
  onClose,
  theme,
  onToggleTheme,
  view,
  onSelectView,
  targets,
  activeTargetId,
  onSelectTarget,
  onAddTarget,
  onOpenSettings,
  dict,
}) => {
  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden anim-backdrop-in"
        />
      )}

      <aside
        className={`glass-sidebar fixed inset-y-0 left-0 z-50 w-72 flex flex-col justify-between transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          paddingTop: 'env(safe-area-inset-top, 0px)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          paddingLeft: 'env(safe-area-inset-left, 0px)',
        }}
      >
        {/* Top zone: minimal header (only app name + theme toggle + mobile close) */}
        <div className="flex flex-col min-h-0 flex-1">
          <div className="flex items-center justify-between px-5 h-16 shrink-0 border-b border-[var(--border)]">
            <span className="font-display text-lg font-bold tracking-tight text-[var(--text)] whitespace-nowrap">
              Savewish
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleTheme}
                title={dict.toggleTheme}
                aria-label={dict.toggleTheme}
                className="w-9 h-9 rounded-xl glass-chip-btn flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)]"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                title={dict.closeMenu}
                aria-label={dict.closeMenu}
                className="lg:hidden w-9 h-9 rounded-xl glass-chip-btn flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Segmented pill view selector */}
          <div className="px-4 pt-5 pb-3 shrink-0">
            <div
              role="tablist"
              aria-label="Navigation"
              className="grid grid-cols-2 p-1 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={view === 'overview'}
                onClick={() => {
                  onSelectView('overview');
                  onClose();
                }}
                className={`h-9 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
                  view === 'overview'
                    ? 'bg-[#22C55E] text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {dict.navOverview}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === 'history'}
                onClick={() => {
                  onSelectView('history');
                  onClose();
                }}
                className={`h-9 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
                  view === 'history'
                    ? 'bg-[#22C55E] text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {dict.navHistory}
              </button>
            </div>
          </div>

          {/* Multi-target goals list */}
          <div className="flex-1 overflow-y-auto px-4 py-2 no-scrollbar">
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {dict.targetsSection}
              </span>
              <button
                type="button"
                onClick={() => {
                  onAddTarget();
                  onClose();
                }}
                title={dict.newGoalBtn}
                aria-label={dict.newGoalBtn}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <ul className="space-y-1">
              {targets.map((target, index) => {
                const isActive = target.id === activeTargetId;
                const label = target.name.trim() || `${dict.targetsSection} ${index + 1}`;
                return (
                  <li key={target.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTarget(target.id);
                        onSelectView('overview');
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-sm transition-colors ${
                        isActive
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] font-medium'
                      }`}
                    >
                      <span className="truncate">{label}</span>
                      <span className="font-mono-tab text-[11px] opacity-80 shrink-0">
                        {target.goal}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Minimal footer: only gear icon to open Settings */}
        <div className="px-4 py-3 border-t border-[var(--border)] flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            title={dict.openSettings}
            aria-label={dict.openSettings}
            className="w-10 h-10 rounded-xl glass-chip-btn flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)]"
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>
        </div>
      </aside>
    </>
  );
};
