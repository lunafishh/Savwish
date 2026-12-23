import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  History,
  LayoutGrid,
  Menu,
  Plus,
  Settings,
  Target,
  WifiOff,
} from 'lucide-react';
import {registerSW} from 'virtual:pwa-register';
import {AddPullModal} from './components/AddPullModal';
import {AmbientBackground} from './components/AmbientBackground';
import {ConfirmModal} from './components/ConfirmModal';
import {HistoryView} from './components/HistoryView';
import {OverviewView} from './components/OverviewView';
import {SettingsModal} from './components/SettingsModal';
import {Sidebar} from './components/Sidebar';
import {ToastContainer} from './components/ToastContainer';
import {WelcomeModal} from './components/WelcomeModal';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {getDict} from './lib/i18n';
import {
  appendHistoryPoint,
  computeWishMetrics,
  createEmptyState,
  loadState,
  loadTheme,
  loadWallpaperPrefs,
  normalizeState,
  saveState,
  saveTheme,
  saveWallpaperPrefs,
} from './lib/storage';
import {
  clearWallpaperBlob,
  loadWallpaperBlob,
  saveWallpaperBlob,
} from './lib/wallpaperDb';
import type {
  AppLang,
  AppTheme,
  AppView,
  ConfirmOptions,
  PullLog,
  PullStatus,
  SavewishState,
  SettingsTab,
  ToastItem,
  ToastTone,
  WallpaperPrefs,
} from './types';

export default function App() {
  const [state, setState] = useState<SavewishState>(() => loadState());
  const [theme, setTheme] = useState<AppTheme>(() => loadTheme());
  const [view, setView] = useState<AppView>('overview');
  const [viewAnimDir, setViewAnimDir] = useState<'left' | 'right'>('right');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('general');
  const [addPullOpen, setAddPullOpen] = useState(false);
  const [confirmOptions, setConfirmOptions] = useState<ConfirmOptions | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [wallpaperUrl, setWallpaperUrl] = useState<string | null>(null);
  const [wallpaperPrefs, setWallpaperPrefs] = useState<WallpaperPrefs>(() =>
    loadWallpaperPrefs(),
  );
  const wallpaperUrlRef = useRef<string | null>(null);

  const isOnline = useOnlineStatus();
  const dict = useMemo(() => getDict(state.lang), [state.lang]);
  const metrics = useMemo(() => computeWishMetrics(state), [state]);

  const showToast = useCallback((message: string, tone: ToastTone = 'emerald') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), {id, message, tone}]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Register PWA service worker with autoUpdate
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('serviceWorker' in navigator) ||
      !window.isSecureContext
    ) {
      return;
    }
    try {
      registerSW({
        immediate: true,
        onRegisterError() {
          // Ignore registration errors on restricted hosts/subpaths
        },
      });
    } catch {
      // Never block rendering if SW registration fails
    }
  }, []);

  // Sync theme to documentElement + meta theme-color
  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      meta.setAttribute('content', isDark ? '#0B0F17' : '#F3F6FA');
    }
    saveTheme(theme);
  }, [theme]);

  // Sync document language
  useEffect(() => {
    document.documentElement.lang = state.lang;
  }, [state.lang]);

  // Persist Savewish state
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Persist wallpaper prefs
  useEffect(() => {
    saveWallpaperPrefs(wallpaperPrefs);
  }, [wallpaperPrefs]);

  // Load custom wallpaper from IndexedDB on boot
  useEffect(() => {
    let active = true;
    void loadWallpaperBlob().then((blob) => {
      if (!active || !blob) return;
      const url = URL.createObjectURL(blob);
      wallpaperUrlRef.current = url;
      setWallpaperUrl(url);
    });
    return () => {
      active = false;
      if (wallpaperUrlRef.current) {
        URL.revokeObjectURL(wallpaperUrlRef.current);
        wallpaperUrlRef.current = null;
      }
    };
  }, []);

  // Keyboard shortcuts: Cmd/Ctrl+, for Settings, Escape to close modals/drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === ',') {
        e.preventDefault();
        setSettingsOpen((prev) => {
          if (!prev) setSettingsTab('general');
          return !prev;
        });
        return;
      }
      if (e.key === 'Escape') {
        if (confirmOptions) {
          setConfirmOptions(null);
        } else if (addPullOpen) {
          setAddPullOpen(false);
        } else if (settingsOpen) {
          setSettingsOpen(false);
        } else if (sidebarOpen) {
          setSidebarOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmOptions, addPullOpen, settingsOpen, sidebarOpen]);

  const handleSelectView = useCallback(
    (next: AppView) => {
      if (next === view) return;
      setViewAnimDir(next === 'history' ? 'right' : 'left');
      setView(next);
    },
    [view],
  );

  const openSettings = useCallback((tab: SettingsTab = 'general') => {
    setSettingsTab(tab);
    setSettingsOpen(true);
  }, []);

  const updateTreasury = useCallback(
    (updater: (prev: SavewishState) => Pick<SavewishState, 'primos' | 'fates'>) => {
      setState((prev) => {
        const nextAmounts = updater(prev);
        const totalWishes =
          nextAmounts.fates + Math.floor(nextAmounts.primos / 160);
        return {
          ...prev,
          ...nextAmounts,
          history: appendHistoryPoint(prev.history, totalWishes),
        };
      });
    },
    [],
  );

  const handleAddTarget = useCallback(() => {
    const newId = `target_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      targets: [
        ...prev.targets,
        {
          id: newId,
          name:
            prev.lang === 'fr'
              ? `Objectif ${prev.targets.length + 1}`
              : `Goal ${prev.targets.length + 1}`,
          date: '',
          img: '',
          goal: 180,
        },
      ],
      activeTargetId: newId,
    }));
    showToast(dict.targetAddedToast, 'emerald');
    openSettings('target');
  }, [dict.targetAddedToast, openSettings, showToast]);

  const handleDeleteActiveTarget = useCallback(() => {
    if (state.targets.length <= 1) {
      showToast(dict.minOneTargetErr, 'amber');
      return;
    }
    setConfirmOptions({
      title: dict.deleteTargetTitle,
      message: dict.deleteTargetMsg,
      confirmLabel: dict.deleteBtn,
      cancelLabel: dict.cancelBtn,
      destructive: true,
      onConfirm: () => {
        setState((prev) => {
          const remaining = prev.targets.filter((t) => t.id !== prev.activeTargetId);
          return {
            ...prev,
            targets: remaining.length > 0 ? remaining : prev.targets,
            activeTargetId: remaining[0]?.id || prev.activeTargetId,
          };
        });
        setSettingsOpen(false);
        showToast(dict.targetDeletedToast, 'rose');
      },
    });
  }, [state.targets.length, dict, showToast]);

  const handleSavePull = useCallback(
    (entry: {charName: string; date: string; pity: number; status: PullStatus}) => {
      const newLog: PullLog = {
        id: `pull_${Date.now()}`,
        ...entry,
      };
      setState((prev) => ({
        ...prev,
        pullLogs: [...prev.pullLogs, newLog],
      }));
      showToast(dict.pullAddedToast, 'emerald');
    },
    [dict.pullAddedToast, showToast],
  );

  const handleRequestDeletePull = useCallback(
    (log: PullLog) => {
      setConfirmOptions({
        title: dict.deletePullTitle,
        message: `${log.charName} — ${dict.deletePullMsg}`,
        confirmLabel: dict.deleteBtn,
        cancelLabel: dict.cancelBtn,
        destructive: true,
        onConfirm: () => {
          setState((prev) => ({
            ...prev,
            pullLogs: prev.pullLogs.filter((l) => l.id !== log.id),
          }));
          showToast(dict.pullDeletedToast, 'rose');
        },
      });
    },
    [dict, showToast],
  );

  const handleSaveProfileAndTarget = useCallback(
    (patch: {
      username: string;
      lang: AppLang;
      targetName: string;
      targetDate: string;
      targetImg: string;
      targetGoal: number;
      pity: number;
      primos: number;
      fates: number;
      hasGuarantee: boolean;
    }) => {
      setState((prev) => {
        const totalWishes = patch.fates + Math.floor(patch.primos / 160);
        const updatedTargets = prev.targets.map((t) =>
          t.id === prev.activeTargetId
            ? {
                ...t,
                name: patch.targetName,
                date: patch.targetDate,
                img: patch.targetImg,
                goal: patch.targetGoal,
              }
            : t,
        );
        return {
          ...prev,
          username: patch.username,
          lang: patch.lang,
          targets: updatedTargets,
          pity: patch.pity,
          primos: patch.primos,
          fates: patch.fates,
          hasGuarantee: patch.hasGuarantee,
          history: appendHistoryPoint(prev.history, totalWishes),
        };
      });
      showToast(getDict(patch.lang).savedToast, 'emerald');
    },
    [showToast],
  );

  const handleExportData = useCallback(() => {
    const dateStr = new Date().toISOString().split('T')[0];
    const cleanUsername = (state.username || 'User').replace(/[^a-zA-Z0-9_-]/g, '_');
    const fileName = `SaveWish_${cleanUsername}_${dateStr}.json`;
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(dict.exportedToast, 'emerald');
  }, [state, dict.exportedToast, showToast]);

  const handleImportData = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || typeof parsed !== 'object') {
            showToast(dict.importErrToast, 'rose');
            return;
          }
          const normalized = normalizeState(parsed);
          setState(normalized);
          setSettingsOpen(false);
          showToast(getDict(normalized.lang).importedToast, 'emerald');
        } catch {
          showToast(dict.importErrToast, 'rose');
        }
      };
      reader.readAsText(file);
    },
    [dict.importErrToast, showToast],
  );

  const handleRequestReset = useCallback(() => {
    setConfirmOptions({
      title: dict.resetConfirmTitle,
      message: dict.resetConfirmMsg,
      confirmLabel: dict.resetBtn,
      cancelLabel: dict.cancelBtn,
      destructive: true,
      onConfirm: () => {
        const fresh = createEmptyState();
        fresh.isFirstLaunch = false;
        fresh.lang = state.lang;
        setState(fresh);
        setSettingsOpen(false);
        showToast(dict.resetToast, 'rose');
      },
    });
  }, [dict, state.lang, showToast]);

  const handleUploadWallpaper = useCallback(
    async (file: File) => {
      try {
        await saveWallpaperBlob(file);
        if (wallpaperUrlRef.current) {
          URL.revokeObjectURL(wallpaperUrlRef.current);
        }
        const url = URL.createObjectURL(file);
        wallpaperUrlRef.current = url;
        setWallpaperUrl(url);
        showToast(dict.wallpaperSavedToast, 'emerald');
      } catch {
        showToast(dict.wallpaperErrToast, 'rose');
      }
    },
    [dict.wallpaperSavedToast, dict.wallpaperErrToast, showToast],
  );

  const handleRemoveWallpaper = useCallback(async () => {
    try {
      await clearWallpaperBlob();
      if (wallpaperUrlRef.current) {
        URL.revokeObjectURL(wallpaperUrlRef.current);
        wallpaperUrlRef.current = null;
      }
      setWallpaperUrl(null);
      showToast(dict.wallpaperRemovedToast, 'neutral');
    } catch {
      showToast(dict.wallpaperErrToast, 'rose');
    }
  }, [dict.wallpaperRemovedToast, dict.wallpaperErrToast, showToast]);

  const showWelcome = state.isFirstLaunch && !settingsOpen;

  return (
    <div className="relative min-h-[100dvh] flex">
      <AmbientBackground wallpaperUrl={wallpaperUrl} prefs={wallpaperPrefs} />

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        view={view}
        onSelectView={handleSelectView}
        targets={state.targets}
        activeTargetId={state.activeTargetId}
        onSelectTarget={(id) => setState((prev) => ({...prev, activeTargetId: id}))}
        onAddTarget={handleAddTarget}
        onOpenSettings={() => openSettings('general')}
        dict={dict}
      />

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72 min-h-[100dvh]">
        {/* Top Glassmorphic Header */}
        <header
          className="glass-header sticky top-0 z-30 shrink-0"
          style={{paddingTop: 'env(safe-area-inset-top, 0px)'}}
        >
          <div className="max-w-2xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                title={dict.openMenu}
                aria-label={dict.openMenu}
                className="lg:hidden w-9 h-9 rounded-xl glass-chip-btn flex items-center justify-center text-[var(--text)] shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>

              <nav
                aria-label="Navigation principale"
                className="flex items-center gap-5 min-w-0"
              >
                <button
                  type="button"
                  onClick={() => handleSelectView('overview')}
                  className={`text-sm font-semibold whitespace-nowrap transition-colors ${
                    view === 'overview'
                      ? 'text-[var(--text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                  }`}
                >
                  {dict.navOverview}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectView('history')}
                  className={`text-sm font-semibold whitespace-nowrap transition-colors ${
                    view === 'history'
                      ? 'text-[var(--text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                  }`}
                >
                  {dict.navHistory}
                </button>
              </nav>
            </div>

            {/* Compact Icon-Only Actions (w-9 h-9 rounded-xl) */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleAddTarget}
                title={dict.addTargetAria}
                aria-label={dict.addTargetAria}
                className="w-9 h-9 rounded-xl glass-chip-btn flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)]"
              >
                <Target className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setAddPullOpen(true)}
                title={dict.addPullAria}
                aria-label={dict.addPullAria}
                className="w-9 h-9 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white flex items-center justify-center transition-transform active:scale-[0.95]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Content Area (centered max-w-2xl) */}
        <main
          className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-6"
          style={{
            paddingBottom: 'calc(5.5rem + env(safe-area-inset-bottom, 0px))',
          }}
        >
          <div
            key={view}
            className={viewAnimDir === 'right' ? 'anim-view-right' : 'anim-view-left'}
          >
            {view === 'overview' ? (
              <OverviewView
                state={state}
                activeTarget={metrics.activeTarget}
                totalWishes={metrics.totalWishes}
                primoEquivalent={metrics.primoEquivalent}
                effectiveGoal={metrics.effectiveGoal}
                progress={metrics.progress}
                theme={theme}
                dict={dict}
                onSelectTarget={(id) =>
                  setState((prev) => ({...prev, activeTargetId: id}))
                }
                onAddTarget={handleAddTarget}
                onEditTarget={() => openSettings('target')}
                onPrimosChange={(val) =>
                  updateTreasury((prev) => ({primos: val, fates: prev.fates}))
                }
                onFatesChange={(val) =>
                  updateTreasury((prev) => ({primos: prev.primos, fates: val}))
                }
                onPityChange={(val) => setState((prev) => ({...prev, pity: val}))}
                onToggleGuarantee={() =>
                  setState((prev) => ({...prev, hasGuarantee: !prev.hasGuarantee}))
                }
                onOpenAddPull={() => setAddPullOpen(true)}
                onViewAllHistory={() => handleSelectView('history')}
              />
            ) : (
              <HistoryView
                pullLogs={state.pullLogs}
                lang={state.lang}
                dict={dict}
                onOpenAddPull={() => setAddPullOpen(true)}
                onRequestDeletePull={handleRequestDeletePull}
              />
            )}
          </div>
        </main>

        {/* Mobile Bottom Toolbar */}
        <nav
          aria-label="Barre d'actions mobile"
          className="glass-toolbar fixed bottom-0 inset-x-0 z-30 lg:hidden"
          style={{paddingBottom: 'env(safe-area-inset-bottom, 0px)'}}
        >
          <div className="max-w-2xl mx-auto grid grid-cols-3 h-14 px-2">
            <button
              type="button"
              onClick={() => handleSelectView('overview')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                view === 'overview'
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <LayoutGrid className="w-[18px] h-[18px]" />
              <span>{dict.navOverview}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectView('history')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                view === 'history'
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <History className="w-[18px] h-[18px]" />
              <span>{dict.navHistory}</span>
            </button>

            <button
              type="button"
              onClick={() => openSettings('general')}
              className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
            >
              <Settings className="w-[18px] h-[18px]" />
              <span>{dict.openSettings}</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Offline subtle banner */}
      {!isOnline && (
        <div
          className="fixed left-4 z-40 glass-toast px-3 py-2 rounded-xl flex items-center gap-2 text-xs font-medium text-amber-600 dark:text-amber-400"
          style={{bottom: 'calc(4.5rem + env(safe-area-inset-bottom, 0px))'}}
        >
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>{dict.offlineMsg}</span>
        </div>
      )}

      {/* Modals & Toasts */}
      <WelcomeModal
        open={showWelcome}
        dict={dict}
        onComplete={(username) => {
          setState((prev) => ({
            ...prev,
            username,
            isFirstLaunch: false,
          }));
          openSettings('target');
        }}
        onSkip={() => {
          setState((prev) => ({
            ...prev,
            isFirstLaunch: false,
          }));
        }}
      />

      <AddPullModal
        open={addPullOpen}
        dict={dict}
        onClose={() => setAddPullOpen(false)}
        onSave={handleSavePull}
      />

      <SettingsModal
        open={settingsOpen}
        initialTab={settingsTab}
        state={state}
        activeTarget={metrics.activeTarget}
        theme={theme}
        wallpaperUrl={wallpaperUrl}
        wallpaperPrefs={wallpaperPrefs}
        dict={dict}
        onClose={() => setSettingsOpen(false)}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onSaveProfileAndTarget={handleSaveProfileAndTarget}
        onDeleteActiveTarget={handleDeleteActiveTarget}
        onExportData={handleExportData}
        onImportData={handleImportData}
        onRequestReset={handleRequestReset}
        onUploadWallpaper={handleUploadWallpaper}
        onRemoveWallpaper={handleRemoveWallpaper}
        onWallpaperPrefsChange={setWallpaperPrefs}
      />

      <ConfirmModal
        options={confirmOptions}
        defaultConfirmLabel={dict.confirmBtn}
        defaultCancelLabel={dict.cancelBtn}
        onClose={() => setConfirmOptions(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
