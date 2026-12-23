import React, {useMemo, useState} from 'react';
import {Plus, Trash2} from 'lucide-react';
import type {I18nDict} from '../lib/i18n';
import type {AppLang, PullLog, PullStatus} from '../types';

interface HistoryViewProps {
  pullLogs: PullLog[];
  lang: AppLang;
  dict: I18nDict;
  onOpenAddPull: () => void;
  onRequestDeletePull: (log: PullLog) => void;
}

type FilterKey = 'all' | PullStatus;

export const HistoryView: React.FC<HistoryViewProps> = ({
  pullLogs,
  lang,
  dict,
  onOpenAddPull,
  onRequestDeletePull,
}) => {
  const [filter, setFilter] = useState<FilterKey>('all');
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US';

  const sortedLogs = useMemo(
    () =>
      [...pullLogs].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      ),
    [pullLogs],
  );

  const filteredLogs = useMemo(
    () =>
      filter === 'all'
        ? sortedLogs
        : sortedLogs.filter((log) => log.status === filter),
    [sortedLogs, filter],
  );

  const stats = useMemo(() => {
    const total = pullLogs.length;
    const avgPity =
      total > 0
        ? Math.round(pullLogs.reduce((sum, l) => sum + l.pity, 0) / total)
        : 0;
    const wonCount = pullLogs.filter((l) => l.status === 'won').length;
    const lostCount = pullLogs.filter((l) => l.status === 'lost').length;
    const decided = wonCount + lostCount;
    const winRate = decided > 0 ? Math.round((wonCount / decided) * 100) : null;
    return {total, avgPity, winRate};
  }, [pullLogs]);

  const formatStatusLabel = (status: PullStatus) => {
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

  const formatStatusClass = (status: PullStatus) => {
    switch (status) {
      case 'won':
        return 'text-[var(--accent)] font-semibold';
      case 'lost':
        return 'text-rose-500 font-semibold';
      case 'guaranteed':
        return 'text-sky-600 dark:text-sky-400 font-semibold';
      case 'standard':
        return 'text-amber-600 dark:text-amber-400 font-semibold';
      default:
        return 'text-[var(--text-secondary)] font-medium';
    }
  };

  const filters: {key: FilterKey; label: string}[] = [
    {key: 'all', label: dict.filterAll},
    {key: 'won', label: dict.optWon},
    {key: 'lost', label: dict.optLost},
    {key: 'guaranteed', label: dict.optGuaranteed},
    {key: 'standard', label: dict.optStandard},
  ];

  return (
    <div className="space-y-5">
      {/* Header row */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text)]">
            {dict.pullHistoryTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {dict.pullHistorySubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddPull}
          className="h-10 px-4 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold flex items-center gap-1.5 shrink-0 transition-transform active:scale-[0.97]"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">{dict.addPullLogBtn}</span>
        </button>
      </div>

      {/* Summary metrics */}
      <section className="glass-card rounded-2xl p-5 grid grid-cols-3 divide-x divide-[var(--border)]">
        <div className="pr-3">
          <div className="text-xs text-[var(--text-secondary)]">
            {dict.statTotal5}
          </div>
          <div className="mt-1 font-mono-tab text-2xl font-bold text-[var(--text)]">
            {stats.total}
          </div>
        </div>
        <div className="px-4">
          <div className="text-xs text-[var(--text-secondary)]">
            {dict.statAvgPity}
          </div>
          <div className="mt-1 font-mono-tab text-2xl font-bold text-[var(--text)]">
            {stats.total > 0 ? stats.avgPity : '—'}
          </div>
        </div>
        <div className="pl-4">
          <div className="text-xs text-[var(--text-secondary)]">
            {dict.statWinRate}
          </div>
          <div className="mt-1 font-mono-tab text-2xl font-bold text-[var(--accent)]">
            {stats.winRate !== null ? `${stats.winRate}%` : '—'}
          </div>
        </div>
      </section>

      {/* Filter segmented bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {filters.map((item) => {
          const active = filter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`h-8 px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#22C55E] text-white'
                  : 'glass-chip-btn text-[var(--text-secondary)] hover:text-[var(--text)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* History list / table */}
      <section className="glass-card rounded-2xl overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="py-12 px-5 text-center">
            <p className="text-sm text-[var(--text-secondary)]">
              {pullLogs.length === 0 ? dict.noPullsLogged : dict.noFilteredPulls}
            </p>
            {pullLogs.length === 0 && (
              <button
                type="button"
                onClick={onOpenAddPull}
                className="mt-4 h-10 px-4 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{dict.addPullLogBtn}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs font-semibold text-[var(--text-secondary)]">
                  <th className="py-3.5 px-4 sm:px-5">{dict.thChar}</th>
                  <th className="py-3.5 px-3 hidden sm:table-cell">{dict.thDate}</th>
                  <th className="py-3.5 px-3 text-right">{dict.thPity}</th>
                  <th className="py-3.5 px-3 hidden md:table-cell">{dict.thStatus}</th>
                  <th className="py-3.5 px-3 sm:px-5 text-right w-14">
                    <span className="sr-only">{dict.thAction}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-sm">
                {filteredLogs.map((log) => {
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
                    <tr
                      key={log.id}
                      className="hover:bg-[var(--surface-subtle)] transition-colors"
                    >
                      <td className="py-3.5 px-4 sm:px-5">
                        <div className="font-semibold text-[var(--text)]">
                          {log.charName}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[var(--text-secondary)] md:hidden">
                          <span className="font-mono-tab sm:hidden">{dateStr}</span>
                          <span className="sm:hidden" aria-hidden="true">·</span>
                          <span className={formatStatusClass(log.status)}>
                            {formatStatusLabel(log.status)}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 hidden sm:table-cell font-mono-tab text-xs text-[var(--text-secondary)] whitespace-nowrap">
                        {dateStr}
                      </td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <span
                          className={`font-mono-tab font-bold ${
                            isEarly
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-[var(--text)]'
                          }`}
                        >
                          {log.pity}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 px-3 hidden md:table-cell text-xs whitespace-nowrap ${formatStatusClass(
                          log.status,
                        )}`}
                      >
                        {formatStatusLabel(log.status)}
                      </td>
                      <td className="py-3.5 px-3 sm:px-5 text-right">
                        <button
                          type="button"
                          onClick={() => onRequestDeletePull(log)}
                          title={dict.deleteBtn}
                          aria-label={`${dict.deleteBtn} ${log.charName}`}
                          className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
