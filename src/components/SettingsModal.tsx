import React, {useEffect, useRef, useState} from 'react';
import {
  Download,
  ImagePlus,
  RotateCcw,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import type {I18nDict} from '../lib/i18n';
import type {
  AppLang,
  AppTheme,
  SavewishState,
  SettingsTab,
  TargetGoal,
  WallpaperPrefs,
} from '../types';

interface SettingsModalProps {
  open: boolean;
  initialTab: SettingsTab;
  state: SavewishState;
  activeTarget: TargetGoal;
  theme: AppTheme;
  wallpaperUrl: string | null;
  wallpaperPrefs: WallpaperPrefs;
  dict: I18nDict;
  onClose: () => void;
  onToggleTheme: () => void;
  onSaveProfileAndTarget: (patch: {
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
  }) => void;
  onDeleteActiveTarget: () => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  onRequestReset: () => void;
  onUploadWallpaper: (file: File) => void;
  onRemoveWallpaper: () => void;
  onWallpaperPrefsChange: (prefs: WallpaperPrefs) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  initialTab,
  state,
  activeTarget,
  theme,
  wallpaperUrl,
  wallpaperPrefs,
  dict,
  onClose,
  onToggleTheme,
  onSaveProfileAndTarget,
  onDeleteActiveTarget,
  onExportData,
  onImportData,
  onRequestReset,
  onUploadWallpaper,
  onRemoveWallpaper,
  onWallpaperPrefsChange,
}) => {
  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const [showIosGuide, setShowIosGuide] = useState(false);

  // Draft form fields
  const [username, setUsername] = useState(state.username);
  const [lang, setLang] = useState<AppLang>(state.lang);
  const [targetName, setTargetName] = useState(activeTarget.name);
  const [targetDate, setTargetDate] = useState(activeTarget.date);
  const [targetImgUrl, setTargetImgUrl] = useState('');
  const [targetImgData, setTargetImgData] = useState('');
  const [targetFileName, setTargetFileName] = useState('');
  const [targetGoal, setTargetGoal] = useState(String(activeTarget.goal));
  const [pity, setPity] = useState(String(state.pity));
  const [primos, setPrimos] = useState(String(state.primos));
  const [fates, setFates] = useState(String(state.fates));
  const [hasGuarantee, setHasGuarantee] = useState(state.hasGuarantee);

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const wallpaperInputRef = useRef<HTMLInputElement | null>(null);
  const targetImgInputRef = useRef<HTMLInputElement | null>(null);

  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setUsername(state.username);
      setLang(state.lang);
      setTargetName(activeTarget.name);
      setTargetDate(activeTarget.date);
      setTargetImgUrl(
        activeTarget.img && !activeTarget.img.startsWith('data:')
          ? activeTarget.img
          : '',
      );
      setTargetImgData(
        activeTarget.img && activeTarget.img.startsWith('data:')
          ? activeTarget.img
          : '',
      );
      setTargetFileName('');
      setTargetGoal(String(activeTarget.goal || 180));
      setPity(String(state.pity || 0));
      setPrimos(String(state.primos || 0));
      setFates(String(state.fates || 0));
      setHasGuarantee(state.hasGuarantee);
    }
  }, [open, initialTab, state, activeTarget]);

  if (!open) return null;

  const tabs: {key: SettingsTab; label: string}[] = [
    {key: 'general', label: dict.tabGeneral},
    {key: 'target', label: dict.tabTarget},
    {key: 'data', label: dict.tabData},
    {key: 'guide', label: dict.tabGuide},
  ];

  const handleTargetFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTargetFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setTargetImgData(reader.result);
        setTargetImgUrl('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedImg = targetImgUrl.trim() || targetImgData || '';
    onSaveProfileAndTarget({
      username: username.trim() || dict.traveler,
      lang,
      targetName: targetName.trim(),
      targetDate,
      targetImg: resolvedImg,
      targetGoal: Math.max(1, parseInt(targetGoal, 10) || 180),
      pity: Math.max(0, Math.min(89, parseInt(pity, 10) || 0)),
      primos: Math.max(0, parseInt(primos, 10) || 0),
      fates: Math.max(0, parseInt(fates, 10) || 0),
      hasGuarantee,
    });
    onClose();
  };

  const handleWallpaperPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onUploadWallpaper(file);
    e.target.value = '';
  };

  const handleImportPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onImportData(file);
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex flex-col backdrop-blur-xl anim-settings-in"
      style={{
        backgroundColor:
          theme === 'dark' ? 'rgba(11, 15, 23, 0.88)' : 'rgba(243, 246, 250, 0.88)',
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {/* Sticky Header */}
      <header className="glass-header sticky top-0 z-10 shrink-0">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <h2
            id="settings-modal-title"
            className="font-display text-lg sm:text-xl font-bold text-[var(--text)]"
          >
            {dict.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            title={dict.closeBtn}
            aria-label={dict.closeBtn}
            className="w-9 h-9 rounded-xl glass-chip-btn flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Horizontal Tab Bar with Emerald Underline */}
        <div className="max-w-2xl mx-auto px-4 sm:px-6 flex items-center gap-6 overflow-x-auto no-scrollbar">
          {tabs.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`relative py-3 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 inset-x-0 h-0.5 rounded-full bg-[#22C55E]" />
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <form
          onSubmit={handleSave}
          className="max-w-2xl mx-auto flex flex-col min-h-full"
        >
          <div key={tab} className="anim-tab-in space-y-5 flex-1">
            {tab === 'general' && (
              <>
                {/* Profile & Language */}
                <section className="glass-card rounded-2xl p-5 space-y-4">
                  <h3 className="font-display text-sm font-bold text-[var(--text)]">
                    {dict.profileCardTitle}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="setting-username"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                      >
                        {dict.usernameLabel}
                      </label>
                      <input
                        id="setting-username"
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="luna-input w-full h-11 rounded-xl px-3.5 text-sm font-medium"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="setting-lang"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                      >
                        {dict.languageLabel}
                      </label>
                      <select
                        id="setting-lang"
                        value={lang}
                        onChange={(e) => setLang(e.target.value as AppLang)}
                        className="luna-input w-full h-11 rounded-xl px-3.5 text-sm font-medium"
                      >
                        <option value="fr" className="bg-white text-slate-900 dark:bg-[#0B0F17] dark:text-[#F1F5F9]">
                          Français
                        </option>
                        <option value="en" className="bg-white text-slate-900 dark:bg-[#0B0F17] dark:text-[#F1F5F9]">
                          English
                        </option>
                      </select>
                    </div>
                  </div>
                </section>

                {/* Appearance */}
                <section className="glass-card rounded-2xl p-5 space-y-5">
                  <h3 className="font-display text-sm font-bold text-[var(--text)]">
                    {dict.appearanceCardTitle}
                  </h3>

                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-[var(--text)]">
                        {dict.themeLabel}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {theme === 'dark' ? dict.themeDark : dict.themeLight}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={theme === 'dark'}
                      aria-label={dict.toggleTheme}
                      data-checked={theme === 'dark'}
                      onClick={onToggleTheme}
                      className="luna-toggle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
                    >
                      <span className="luna-toggle-thumb" />
                    </button>
                  </div>

                  {/* Custom Wallpaper (IndexedDB) */}
                  <div className="pt-4 border-t border-[var(--border)] space-y-3.5">
                    <div>
                      <div className="text-sm font-medium text-[var(--text)]">
                        {dict.wallpaperCardTitle}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {dict.wallpaperDesc}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => wallpaperInputRef.current?.click()}
                        className="glass-chip-btn h-10 px-4 rounded-xl text-xs font-semibold text-[var(--text)] inline-flex items-center gap-2"
                      >
                        <ImagePlus className="w-4 h-4 text-[var(--accent)]" />
                        <span>{dict.wallpaperChoose}</span>
                      </button>
                      <input
                        ref={wallpaperInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleWallpaperPick}
                      />

                      {wallpaperUrl && (
                        <button
                          type="button"
                          onClick={onRemoveWallpaper}
                          className="h-10 px-3.5 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{dict.wallpaperRemove}</span>
                        </button>
                      )}
                    </div>

                    {wallpaperUrl && (
                      <div className="space-y-3 pt-1">
                        <div>
                          <div className="flex justify-between text-xs text-[var(--text-secondary)] mb-1.5">
                            <span>{dict.wallpaperOpacity}</span>
                            <span className="font-mono-tab text-[var(--text)]">
                              {Math.round(wallpaperPrefs.opacity * 100)}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0.1}
                            max={0.9}
                            step={0.05}
                            value={wallpaperPrefs.opacity}
                            onChange={(e) =>
                              onWallpaperPrefsChange({
                                ...wallpaperPrefs,
                                opacity: parseFloat(e.target.value),
                              })
                            }
                            className="luna-range"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-xs text-[var(--text-secondary)] mb-1.5">
                            <span>{dict.wallpaperBlur}</span>
                            <span className="font-mono-tab text-[var(--text)]">
                              {wallpaperPrefs.blur}px
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={24}
                            step={1}
                            value={wallpaperPrefs.blur}
                            onChange={(e) =>
                              onWallpaperPrefsChange({
                                ...wallpaperPrefs,
                                blur: parseInt(e.target.value, 10),
                              })
                            }
                            className="luna-range"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </section>

                {/* PWA Install Card */}
                {(!isInstalled && (isInstallable || isIOS)) && (
                  <section className="glass-card rounded-2xl p-5 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display text-sm font-bold text-[var(--text)]">
                        {dict.pwaCardTitle}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (isInstallable) {
                          void install();
                        } else {
                          setShowIosGuide(true);
                        }
                      }}
                      className="glass-chip-btn h-9 px-3.5 rounded-xl text-xs font-semibold text-[var(--accent)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>{dict.pwaInstallBtn}</span>
                    </button>
                  </section>
                )}

                {isInstalled && (
                  <section className="glass-card rounded-2xl p-5">
                    <h3 className="font-display text-sm font-bold text-[var(--text)]">
                      {dict.pwaCardTitle}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {dict.pwaInstalledNote}
                    </p>
                  </section>
                )}

                {/* Subtle fallback button if desktop browser hasn't fired beforeinstallprompt yet */}
                {!isInstalled && !isInstallable && !isIOS && (
                  <section className="glass-card rounded-2xl p-5 flex items-center justify-between gap-4">
                    <h3 className="font-display text-sm font-bold text-[var(--text)]">
                      {dict.pwaCardTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowIosGuide(true)}
                      className="glass-chip-btn h-9 px-3.5 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>{dict.pwaInstallBtn}</span>
                    </button>
                  </section>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold transition-transform active:scale-[0.97]"
                  >
                    {dict.saveBtn}
                  </button>
                </div>
              </>
            )}

            {tab === 'target' && (
              <>
                <section className="glass-card rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-sm font-bold text-[var(--text)]">
                      {dict.targetCardTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={onDeleteActiveTarget}
                      className="text-xs font-semibold text-rose-500 hover:underline"
                    >
                      {dict.deleteTargetBtn}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="setting-char-name"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                      >
                        {dict.charNameLabel}
                      </label>
                      <input
                        id="setting-char-name"
                        type="text"
                        value={targetName}
                        onChange={(e) => setTargetName(e.target.value)}
                        className="luna-input w-full h-11 rounded-xl px-3.5 text-sm font-medium"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="setting-char-date"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                      >
                        {dict.charDateLabel}
                      </label>
                      <input
                        id="setting-char-date"
                        type="date"
                        value={targetDate}
                        onChange={(e) => setTargetDate(e.target.value)}
                        className="luna-input font-mono-tab w-full h-11 rounded-xl px-3.5 text-sm font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="setting-goal-wishes"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      {dict.targetWishesLabel}
                    </label>
                    <input
                      id="setting-goal-wishes"
                      type="number"
                      min={1}
                      required
                      value={targetGoal}
                      onChange={(e) => setTargetGoal(e.target.value)}
                      className="luna-input font-mono-tab w-full h-11 rounded-xl px-3.5 text-sm font-semibold"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <label
                      htmlFor="setting-char-img"
                      className="block text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      {dict.targetImgLabel}
                    </label>
                    <input
                      id="setting-char-img"
                      type="text"
                      value={targetImgUrl}
                      onChange={(e) => {
                        setTargetImgUrl(e.target.value);
                        if (e.target.value) setTargetImgData('');
                      }}
                      placeholder="https://..."
                      className="luna-input w-full h-11 rounded-xl px-3.5 text-sm font-medium"
                    />
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => targetImgInputRef.current?.click()}
                        className="glass-chip-btn h-9 px-3.5 rounded-xl text-xs font-semibold text-[var(--text)] inline-flex items-center gap-1.5"
                      >
                        <ImagePlus className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>{dict.uploadFile}</span>
                      </button>
                      <input
                        ref={targetImgInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleTargetFileChange}
                      />
                      {targetFileName && (
                        <span className="font-mono-tab text-xs text-[var(--text-secondary)] truncate max-w-[180px]">
                          {targetFileName}
                        </span>
                      )}
                      {(targetImgUrl || targetImgData) && (
                        <button
                          type="button"
                          onClick={() => {
                            setTargetImgUrl('');
                            setTargetImgData('');
                            setTargetFileName('');
                          }}
                          className="text-xs font-semibold text-rose-500 hover:underline"
                        >
                          {dict.wallpaperRemove}
                        </button>
                      )}
                    </div>
                  </div>
                </section>

                {/* Treasury & Pity Adjustments */}
                <section className="glass-card rounded-2xl p-5 space-y-4">
                  <h3 className="font-display text-sm font-bold text-[var(--text)]">
                    {dict.treasuryCardTitle}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label
                        htmlFor="setting-pity"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                      >
                        {dict.currentPityLabel}
                      </label>
                      <input
                        id="setting-pity"
                        type="number"
                        min={0}
                        max={89}
                        value={pity}
                        onChange={(e) => setPity(e.target.value)}
                        className="luna-input font-mono-tab w-full h-11 rounded-xl px-3.5 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="setting-primos"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                      >
                        {dict.primos}
                      </label>
                      <input
                        id="setting-primos"
                        type="number"
                        min={0}
                        value={primos}
                        onChange={(e) => setPrimos(e.target.value)}
                        className="luna-input font-mono-tab w-full h-11 rounded-xl px-3.5 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="setting-fates"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                      >
                        {dict.fates}
                      </label>
                      <input
                        id="setting-fates"
                        type="number"
                        min={0}
                        value={fates}
                        onChange={(e) => setFates(e.target.value)}
                        className="luna-input font-mono-tab w-full h-11 rounded-xl px-3.5 text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-4">
                    <span className="text-sm font-medium text-[var(--text)]">
                      {dict.guarantee5}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={hasGuarantee}
                      aria-label={dict.guarantee5}
                      data-checked={hasGuarantee}
                      onClick={() => setHasGuarantee((prev) => !prev)}
                      className="luna-toggle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
                    >
                      <span className="luna-toggle-thumb" />
                    </button>
                  </div>
                </section>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold transition-transform active:scale-[0.97]"
                  >
                    {dict.saveBtn}
                  </button>
                </div>
              </>
            )}

            {tab === 'data' && (
              <>
                <section className="glass-card rounded-2xl p-5 space-y-4">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[var(--text)]">
                      {dict.backupTitle}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {dict.backupDesc}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={onExportData}
                      className="glass-chip-btn h-11 px-4 rounded-xl text-sm font-semibold text-[var(--text)] inline-flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4 text-[var(--accent)]" />
                      <span>{dict.exportBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => importInputRef.current?.click()}
                      className="glass-chip-btn h-11 px-4 rounded-xl text-sm font-semibold text-[var(--text)] inline-flex items-center justify-center gap-2"
                    >
                      <Upload className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                      <span>{dict.importBtn}</span>
                    </button>
                    <input
                      ref={importInputRef}
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={handleImportPick}
                    />
                  </div>
                </section>

                <section className="glass-card rounded-2xl p-5 space-y-4">
                  <div>
                    <h3 className="font-display text-sm font-bold text-rose-500">
                      {dict.resetTitle}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {dict.resetDesc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onRequestReset}
                    className="h-10 px-4 rounded-xl bg-rose-500/12 hover:bg-rose-500/20 text-rose-500 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{dict.resetBtn}</span>
                  </button>
                </section>
              </>
            )}

            {tab === 'guide' && (
              <>
                <section className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="font-display text-sm font-bold text-[var(--text)]">
                    {dict.guideShortcutsTitle}
                  </h3>
                  <div className="divide-y divide-[var(--border)] text-sm">
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <span className="text-[var(--text-secondary)]">
                        {dict.guideShortcutSettings}
                      </span>
                      <kbd className="font-mono-tab text-xs px-2 py-1 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text)]">
                        Ctrl/⌘ + ,
                      </kbd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <span className="text-[var(--text-secondary)]">
                        {dict.guideShortcutEscape}
                      </span>
                      <kbd className="font-mono-tab text-xs px-2 py-1 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text)]">
                        Échap
                      </kbd>
                    </div>
                  </div>
                </section>

                <section className="glass-card rounded-2xl p-5 space-y-2.5">
                  <h3 className="font-display text-sm font-bold text-[var(--text)]">
                    {dict.guideTipsTitle}
                  </h3>
                  <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                    <li>{dict.guideTip1}</li>
                    <li>{dict.guideTip2}</li>
                    <li>{dict.guideTip3}</li>
                  </ul>
                </section>

                <section className="glass-card rounded-2xl p-5 space-y-2">
                  <h3 className="font-display text-sm font-bold text-[var(--text)]">
                    {dict.guidePrivacyTitle}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {dict.guidePrivacyText}
                  </p>
                </section>
              </>
            )}
          </div>

          {/* Discreet centered footer signature */}
          <footer className="pt-10 pb-2 text-center">
            <p className="font-mono-tab text-xs text-[var(--text-secondary)] opacity-75">
              v0.1 • made by lunafish
            </p>
          </footer>
        </form>
      </div>

      {/* iOS / Manual PWA Install Guide Sub-Modal */}
      {showIosGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/45 backdrop-blur-md anim-backdrop-in"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowIosGuide(false)}
        >
          <div
            className="glass-modal anim-modal-in w-full max-w-sm rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-base font-bold text-[var(--text)]">
              {dict.pwaIosGuideTitle}
            </h3>
            <ol className="mt-3 space-y-2 text-sm text-[var(--text-secondary)] list-decimal list-inside leading-relaxed">
              <li>{dict.pwaIosStep1}</li>
              <li>{dict.pwaIosStep2}</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="mt-5 w-full h-10 rounded-xl glass-chip-btn text-sm font-semibold text-[var(--text)]"
            >
              {dict.closeBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
