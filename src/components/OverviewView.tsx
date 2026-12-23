import React from 'react';
import {
  ArrowRight,
  Calendar,
  Minus,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import type {I18nDict} from '../lib/i18n';
import {getDaysUntil} from '../lib/storage';
import type {AppTheme, PullLog, SavewishState, TargetGoal} from '../types';
import {SavingsChart} from './SavingsChart';

interface OverviewViewProps {
  state: SavewishState;
  activeTarget: TargetGoal;
  totalWishes: number;
  primoEquivalent: number;
  effectiveGoal: number;
  progress: number;
  theme: AppTheme;
  dict: I18nDict;
  onSelectTarget: (id: string) => void;
  onAddTarget: () => void;
  onEditTarget: () => void;
  onPrimosChange: (val: number) => void;
  onFatesChange: (val: number) => void;
  onPityChange: (val: number) => void;
  onToggleGuarantee: () => void;
  onOpenAddPull: () => void;
  onViewAllHistory: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  state,
  activeTarget,
  totalWishes,
  primoEquivalent,
  effectiveGoal,
  progress,
  theme,
  dict,
  onSelectTarget,
  onAddTarget,
  onEditTarget,
  onPrimosChange,
  onFatesChange,
  onPityChange,
  onToggleGuarantee,
  onOpenAddPull,
  onViewAllHistory,
}) => {
  const locale = state.lang === 'fr' ? 'fr-FR' : 'en-US';
  const daysLeft = getDaysUntil(activeTarget.date);
  const formattedDate = activeTarget.date
    ? (() => {
        const d = new Date(`${activeTarget.date}T00:00:00`);
        return Number.isNaN(d.getTime())
          ? activeTarget.date
          : d.toLocaleDateString(locale, {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            });
      })()
    : dict.noDateSet;

  const recentLogs: PullLog[] = [...state.pullLogs]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  const greetingName = state.username.trim() || dict.traveler;

  const formatStatusLabel = (status: PullLog['status']) => {
    switch (status) {
      case 'won':
        return dict.optWon;
      case 'lost':
        return dict.optLost;
      case 'guaranteed':
        return dict.optGuaranteed;
      case 'standard':
        return dict.optStandard;
      default:
        return dict.optUnknown;
    }
  };

  const formatStatusColor = (status: PullLog['status']) => {
    switch (status) {
      case 'won':
        return 'text-[var(--accent)]';
      case 'lost':
        return 'text-rose-500';
      case 'guaranteed':
        return 'text-sky-600 dark:text-sky-400';
      case 'standard':
        return 'text-amber-600 dark:text-amber-400';
      default:
        return 'text-[var(--text-secondary)]';
    }
  };

  return (
    <div className="space-y-5">
      {/* Compact Greeting + Target Switcher */}
      <div className="flex flex-col gap-3">
        <p className="text-sm text-[var(--text-secondary)]">
          {dict.greeting},{' '}
          <span className="font-semibold text-[var(--text)]">{greetingName}</span>
        </p>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {state.targets.map((target, index) => {
            const isActive = target.id === activeTarget.id;
            const name = target.name.trim() || `${dict.targetsSection} ${index + 1}`;
            return (
              <button
                key={target.id}
                type="button"
                onClick={() => onSelectTarget(target.id)}
                className={`h-9 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? 'bg-[#22C55E] text-white shadow-sm'
                    : 'glass-chip-btn text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {name}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onAddTarget}
            title={dict.newGoalBtn}
            aria-label={dict.newGoalBtn}
            className="h-9 px-3 rounded-xl glass-chip-btn text-xs font-semibold text-[var(--accent)] flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{dict.newGoalBtn}</span>
          </button>
        </div>
      </div>

      {/* Hero Target Goal Card */}
      <section className="glass-card relative overflow-hidden rounded-3xl p-5 sm:p-7 min-h-[220px] flex flex-col justify-between">
        {activeTarget.img && (
          <>
            <img
              src={activeTarget.img}
              alt={activeTarget.name || dict.noTargetSet}
              referrerPolicy="no-referrer"
              className="char-artwork-mask absolute inset-y-0 right-0 w-3/4 h-full object-cover object-top opacity-35 dark:opacity-40 pointer-events-none select-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  theme === 'dark'
                    ? 'linear-gradient(90deg, rgba(11,15,23,0.92) 0%, rgba(11,15,23,0.68) 52%, rgba(11,15,23,0.22) 100%)'
                    : 'linear-gradient(90deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.72) 52%, rgba(255,255,255,0.24) 100%)',
              }}
            />
          </>
        )}

        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text)] leading-tight break-words text-balance">
              {activeTarget.name.trim() || dict.noTargetSet}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>{dict.bannerExpected}</span>
              </span>
              <span className="font-mono-tab text-[var(--text)] font-medium">
                {formattedDate}
              </span>
              {daysLeft !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tab text-[var(--accent)] font-medium">
                    {daysLeft} {daysLeft === 1 ? dict.dayRemaining : dict.daysRemaining}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onEditTarget}
            title={dict.tabTarget}
            aria-label={dict.tabTarget}
            className="w-9 h-9 rounded-xl glass-chip-btn flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)] shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="relative z-10 mt-8">
          <div className="flex items-baseline justify-between gap-3 mb-2.5">
            <span className="text-xs sm:text-sm text-[var(--text-secondary)]">
              {dict.goalProgress}
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-mono-tab text-[var(--text)] font-medium">
                {totalWishes} / {effectiveGoal} {dict.wishesLabel}
              </span>
            </span>
            <span className="font-mono-tab text-xl sm:text-2xl font-bold text-[var(--accent)]">
              {progress}%
            </span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#4ADE80] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{width: `${progress}%`}}
            />
          </div>
        </div>
      </section>

      {/* Available Wishes + Pity & Guarantee */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <section className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-3">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {dict.availableWishes}
          </span>
          <div>
            <div className="font-mono-tab text-4xl font-bold tracking-tight text-[var(--text)]">
              {totalWishes}
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {dict.equivalentTo}{' '}
              <span className="font-mono-tab font-semibold text-[var(--text)]">
                {primoEquivalent.toLocaleString(locale)}
              </span>{' '}
              {dict.primosShort}
            </p>
          </div>
        </section>

        <section className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {dict.pityTracker}
          </span>

          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="overview-pity-input"
                className="text-sm font-medium text-[var(--text)]"
              >
                {dict.currentPityLabel}
              </label>
              <input
                id="overview-pity-input"
                type="number"
                min={0}
                max={89}
                value={state.pity}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  onPityChange(Number.isNaN(val) ? 0 : Math.max(0, Math.min(89, val)));
                }}
                className="luna-input font-mono-tab w-20 h-9 rounded-xl px-3 text-right text-base font-bold"
              />
            </div>

            <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-sm font-medium text-[var(--text)]">
                  {dict.guarantee5}
                </span>
                <span
                  className={`text-xs font-medium ${
                    state.hasGuarantee
                      ? 'text-[var(--accent)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {state.hasGuarantee ? dict.guaranteedActive : dict.fiftyFiftyActive}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={state.hasGuarantee}
                aria-label={dict.guarantee5}
                data-checked={state.hasGuarantee}
                onClick={onToggleGuarantee}
                className="luna-toggle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
              >
                <span className="luna-toggle-thumb" />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Treasury Inputs */}
      <section className="glass-card rounded-2xl p-5">
        <h2 className="text-xs font-semibold text-[var(--text-secondary)] mb-4">
          {dict.treasury}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Primogems */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="primos-input"
                className="text-sm font-medium text-[var(--text)]"
              >
                {dict.primos}
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onPrimosChange(Math.max(0, state.primos - 160))}
                  title="-160"
                  aria-label={`${dict.primos} -160`}
                  className="w-8 h-8 rounded-lg glass-chip-btn flex items-center justify-center text-[var(--text)]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onPrimosChange(state.primos + 160)}
                  title="+160"
                  aria-label={`${dict.primos} +160`}
                  className="w-8 h-8 rounded-lg glass-chip-btn flex items-center justify-center text-[var(--accent)]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <input
              id="primos-input"
              type="number"
              min={0}
              value={state.primos}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                onPrimosChange(Number.isNaN(val) ? 0 : Math.max(0, val));
              }}
              className="luna-input font-mono-tab w-full h-12 rounded-xl px-4 text-xl font-bold"
            />
          </div>

          {/* Intertwined Fates */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="fates-input"
                className="text-sm font-medium text-[var(--text)]"
              >
                {dict.fates}
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onFatesChange(Math.max(0, state.fates - 1))}
                  title="-1"
                  aria-label={`${dict.fates} -1`}
                  className="w-8 h-8 rounded-lg glass-chip-btn flex items-center justify-center text-[var(--text)]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onFatesChange(state.fates + 1)}
                  title="+1"
                  aria-label={`${dict.fates} +1`}
                  className="w-8 h-8 rounded-lg glass-chip-btn flex items-center justify-center text-[var(--accent)]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <input
              id="fates-input"
              type="number"
              min={0}
              value={state.fates}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                onFatesChange(Number.isNaN(val) ? 0 : Math.max(0, val));
              }}
              className="luna-input font-mono-tab w-full h-12 rounded-xl px-4 text-xl font-bold"
            />
          </div>
        </div>
      </section>

      {/* Savings Evolution Chart */}
      <section className="glass-card rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-base font-bold text-[var(--text)]">
              {dict.chartTitle}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {dict.chartSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 rounded-full bg-[var(--accent)]" />
              <span>{dict.chartWishesLine}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0 border-t-2 border-dashed border-amber-500 dark:border-amber-400" />
              <span>{dict.chartGoalLine}</span>
            </span>
          </div>
        </div>

        <SavingsChart
          history={state.history}
          effectiveGoal={effectiveGoal}
          theme={theme}
          wishesLabel={dict.chartWishesLine}
          goalLabel={dict.chartGoalLine}
        />
      </section>

      {/* Recent 5★ Pulls Preview */}
      <section className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-display text-base font-bold text-[var(--text)]">
            {dict.recentPullsTitle}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAddPull}
              className="h-8 px-3 rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-white text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{dict.addPullLogBtn}</span>
            </button>
            <button
              type="button"
              onClick={onViewAllHistory}
              className="h-8 px-2.5 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text)] flex items-center gap-1 transition-colors whitespace-nowrap"
            >
              <span>{dict.seeAllPulls}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {recentLogs.length === 0 ? (
          <p className="py-6 text-center text-xs text-[var(--text-secondary)]">
            {dict.noPullsLogged}
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {recentLogs.map((log) => {
              const d = new Date(`${log.date}T00:00:00`);
              const dateStr = Number.isNaN(d.getTime())
                ? log.date
                : d.toLocaleDateString(locale, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });
              const isEarly = log.pity <= 40;

              return (
                <li
                  key={log.id}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[var(--text)] truncate">
                      {log.charName}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <span className="font-mono-tab">{dateStr}</span>
                      <span aria-hidden="true">·</span>
                      <span className={formatStatusColor(log.status)}>
                        {formatStatusLabel(log.status)}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`font-mono-tab text-sm font-bold shrink-0 ${
                      isEarly
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-[var(--text)]'
                    }`}
                  >
                    {log.pity}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
