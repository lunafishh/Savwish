export type AppLang = 'fr' | 'en';
export type AppTheme = 'dark' | 'light';
export type AppView = 'overview' | 'history';
export type SettingsTab = 'general' | 'target' | 'data' | 'guide';

export type PullStatus = 'won' | 'lost' | 'guaranteed' | 'standard' | 'unknown';

export interface TargetGoal {
  id: string;
  name: string;
  date: string;
  img: string;
  goal: number;
}

export interface PullLog {
  id: string;
  charName: string;
  date: string;
  pity: number;
  status: PullStatus;
}

export interface HistoryPoint {
  date: string;
  wishes: number;
}

export interface SavewishState {
  username: string;
  lang: AppLang;
  version: string;
  isFirstLaunch: boolean;
  targets: TargetGoal[];
  activeTargetId: string;
  primos: number;
  fates: number;
  pity: number;
  hasGuarantee: boolean;
  pullLogs: PullLog[];
  history: HistoryPoint[];
}

export interface WallpaperPrefs {
  opacity: number; // 0 to 1
  blur: number; // 0 to 24 (px)
}

export type ToastTone = 'emerald' | 'amber' | 'rose' | 'neutral';

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}
