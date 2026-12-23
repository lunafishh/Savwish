import type {AppTheme, SavewishState, TargetGoal, WallpaperPrefs} from '../types';

export const STORAGE_KEY = 'savewish_v0.7';
const LEGACY_KEYS = ['savewish_v0.6', 'savewish_v0.51'];
export const THEME_KEY = 'savewish_theme';
export const WALLPAPER_PREFS_KEY = 'savewish_wallpaper_prefs';

export const DEFAULT_TARGET: TargetGoal = {
  id: 'target_1',
  name: '',
  date: '',
  img: '',
  goal: 180,
};

export function createEmptyState(): SavewishState {
  return {
    username: '',
    lang: 'fr',
    version: '0.7',
    isFirstLaunch: true,
    targets: [{...DEFAULT_TARGET}],
    activeTargetId: 'target_1',
    primos: 0,
    fates: 0,
    pity: 0,
    hasGuarantee: false,
    pullLogs: [],
    history: [],
  };
}

interface LegacyRawState extends Partial<SavewishState> {
  targetCharacter?: {
    name?: string;
    date?: string;
    img?: string;
  };
  targetWishesGoal?: number;
}

export function normalizeState(raw: unknown): SavewishState {
  const base = createEmptyState();
  if (!raw || typeof raw !== 'object') return base;

  const parsed = raw as LegacyRawState;
  const targets: TargetGoal[] =
    Array.isArray(parsed.targets) && parsed.targets.length > 0
      ? parsed.targets.map((t, idx) => ({
          id: typeof t?.id === 'string' && t.id ? t.id : `target_${idx + 1}`,
          name: typeof t?.name === 'string' ? t.name : '',
          date: typeof t?.date === 'string' ? t.date : '',
          img: typeof t?.img === 'string' ? t.img : '',
          goal:
            typeof t?.goal === 'number' && Number.isFinite(t.goal) && t.goal > 0
              ? Math.floor(t.goal)
              : 180,
        }))
      : [
          {
            id: 'target_1',
            name: parsed.targetCharacter?.name ?? '',
            date: parsed.targetCharacter?.date ?? '',
            img: parsed.targetCharacter?.img ?? '',
            goal:
              typeof parsed.targetWishesGoal === 'number' &&
              Number.isFinite(parsed.targetWishesGoal) &&
              parsed.targetWishesGoal > 0
                ? Math.floor(parsed.targetWishesGoal)
                : 180,
          },
        ];

  const activeTargetId =
    parsed.activeTargetId && targets.some((t) => t.id === parsed.activeTargetId)
      ? parsed.activeTargetId
      : targets[0].id;

  const pullLogs = Array.isArray(parsed.pullLogs)
    ? parsed.pullLogs
        .filter((log) => log && typeof log === 'object' && typeof log.charName === 'string')
        .map((log, idx) => ({
          id: typeof log.id === 'string' && log.id ? log.id : `pull_${idx}_${Date.now()}`,
          charName: log.charName,
          date: typeof log.date === 'string' ? log.date : '',
          pity: Math.max(1, Math.min(90, Math.floor(Number(log.pity) || 75))),
          status:
            log.status === 'won' ||
            log.status === 'lost' ||
            log.status === 'guaranteed' ||
            log.status === 'standard' ||
            log.status === 'unknown'
              ? log.status
              : 'unknown',
        }))
    : [];

  const history = Array.isArray(parsed.history)
    ? parsed.history
        .filter((h) => h && typeof h === 'object' && typeof h.date === 'string')
        .slice(-12)
        .map((h) => ({
          date: h.date,
          wishes: Math.max(0, Math.floor(Number(h.wishes) || 0)),
        }))
    : [];

  const lang = parsed.lang === 'en' ? 'en' : 'fr';

  return {
    username: typeof parsed.username === 'string' ? parsed.username : '',
    lang,
    version: '0.7',
    isFirstLaunch: typeof parsed.isFirstLaunch === 'boolean' ? parsed.isFirstLaunch : !parsed.username,
    targets,
    activeTargetId,
    primos: Math.max(0, Math.floor(Number(parsed.primos) || 0)),
    fates: Math.max(0, Math.floor(Number(parsed.fates) || 0)),
    pity: Math.max(0, Math.min(89, Math.floor(Number(parsed.pity) || 0))),
    hasGuarantee: Boolean(parsed.hasGuarantee),
    pullLogs,
    history,
  };
}

export function loadState(): SavewishState {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      LEGACY_KEYS.map((k) => localStorage.getItem(k)).find(Boolean);
    if (!raw) return createEmptyState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return createEmptyState();
  }
}

export function saveState(state: SavewishState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadTheme(): AppTheme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: AppTheme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export const DEFAULT_WALLPAPER_PREFS: WallpaperPrefs = {
  opacity: 0.45,
  blur: 6,
};

export function loadWallpaperPrefs(): WallpaperPrefs {
  try {
    const raw = localStorage.getItem(WALLPAPER_PREFS_KEY);
    if (!raw) return {...DEFAULT_WALLPAPER_PREFS};
    const parsed = JSON.parse(raw) as Partial<WallpaperPrefs>;
    return {
      opacity:
        typeof parsed.opacity === 'number' && Number.isFinite(parsed.opacity)
          ? Math.max(0, Math.min(1, parsed.opacity))
          : DEFAULT_WALLPAPER_PREFS.opacity,
      blur:
        typeof parsed.blur === 'number' && Number.isFinite(parsed.blur)
          ? Math.max(0, Math.min(24, parsed.blur))
          : DEFAULT_WALLPAPER_PREFS.blur,
    };
  } catch {
    return {...DEFAULT_WALLPAPER_PREFS};
  }
}

export function saveWallpaperPrefs(prefs: WallpaperPrefs): void {
  try {
    localStorage.setItem(WALLPAPER_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore
  }
}

export function getActiveTarget(state: SavewishState): TargetGoal {
  return state.targets.find((t) => t.id === state.activeTargetId) || state.targets[0] || DEFAULT_TARGET;
}

export function getDaysUntil(dateString: string): number | null {
  if (!dateString) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  target.setHours(0, 0, 0, 0);
  const diffTime = target.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
}

export function computeWishMetrics(state: SavewishState) {
  const activeTarget = getActiveTarget(state);
  const wishesFromPrimos = Math.floor((state.primos || 0) / 160);
  const totalWishes = (state.fates || 0) + wishesFromPrimos;
  const primoEquivalent = totalWishes * 160 + ((state.primos || 0) % 160);

  let baseGoal = activeTarget.goal || 180;
  if (state.hasGuarantee && baseGoal >= 90) {
    baseGoal = Math.max(90, baseGoal - 90);
  }
  const effectiveGoal = Math.max(1, baseGoal - (state.pity || 0));
  const progress = Math.min(100, Math.floor((totalWishes / effectiveGoal) * 100));
  const remainingWishes = Math.max(0, effectiveGoal - totalWishes);

  return {
    activeTarget,
    wishesFromPrimos,
    totalWishes,
    primoEquivalent,
    effectiveGoal,
    progress,
    remainingWishes,
  };
}

export function appendHistoryPoint(history: SavewishState['history'], currentTotalWishes: number): SavewishState['history'] {
  const last = history[history.length - 1];
  if (last && last.wishes === currentTotalWishes) {
    return history;
  }
  const now = new Date();
  const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const next = [...history, {date: timeLabel, wishes: currentTotalWishes}];
  return next.length > 12 ? next.slice(-12) : next;
}
