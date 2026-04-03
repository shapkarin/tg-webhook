import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TelegramBotInfo } from '../lib/telegram';

export interface SavedBot {
  token: string;
  username: string;
  firstName: string;
  avatarUrl?: string;
}

export interface Preset {
  name: string;
  url: string;
  max_connections?: number;
  secret_token?: string;
  ip_address?: string;
  allowed_updates?: string[];
  drop_pending?: boolean;
}

export interface LogEntry {
  type: 'info' | 'success' | 'error' | 'change';
  time: string;
  msg: string;
  html?: string;
  ts: number;
}

interface AppState {
  isDemoMode: boolean;
  activeToken: string | null;
  activeBot: TelegramBotInfo | null;
  savedBots: SavedBot[];
  presets: Record<string, Preset[]>;
  logs: Record<string, LogEntry[]>;

  setDemoMode: (isDemo: boolean) => void;
  setActiveBot: (token: string | null, botInfo: TelegramBotInfo | null) => void;
  addSavedBot: (bot: SavedBot) => void;
  removeSavedBot: (token: string) => void;
  clearActiveBot: () => void;
  savePreset: (username: string, preset: Preset) => void;
  deletePreset: (username: string, presetName: string) => void;
  addLog: (username: string, log: LogEntry) => void;
  clearLogs: (username: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isDemoMode: false,
      activeToken: null,
      activeBot: null,
      savedBots: [],
      presets: {},
      logs: {},

      setDemoMode: (isDemo) => set({ isDemoMode: isDemo, activeToken: null, activeBot: null }),

      setActiveBot: (token, botInfo) => set({
        activeToken: token,
        activeBot: botInfo,
        isDemoMode: false
      }),

      addSavedBot: (bot) => set((state) => {
        const filtered = state.savedBots.filter(b => b.token !== bot.token);
        return { savedBots: [bot, ...filtered] };
      }),

      removeSavedBot: (token) => set((state) => ({
        savedBots: state.savedBots.filter(b => b.token !== token),
        activeToken: state.activeToken === token ? null : state.activeToken,
        activeBot: state.activeToken === token ? null : state.activeBot
      })),

      clearActiveBot: () => set({ activeToken: null, activeBot: null, isDemoMode: false }),

      savePreset: (username, preset) => set((state) => {
        const userPresets = state.presets[username] || [];
        const filtered = userPresets.filter(p => p.name !== preset.name);
        return { presets: { ...state.presets, [username]: [...filtered, preset] } };
      }),

      deletePreset: (username, presetName) => set((state) => {
        const userPresets = state.presets[username] || [];
        return { presets: { ...state.presets, [username]: userPresets.filter(p => p.name !== presetName) } };
      }),

      addLog: (username, log) => set((state) => {
        const userLogs = state.logs[username] || [];
        const newLogs = [...userLogs, log];
        if (newLogs.length > 200) newLogs.shift();
        return { logs: { ...state.logs, [username]: newLogs } };
      }),

      clearLogs: (username) => set((state) => {
        return { logs: { ...state.logs, [username]: [] } };
      }),
    }),
    {
      name: 'tg-webhook-storage',
      partialize: (state) => ({
        savedBots: state.savedBots,
        presets: state.presets,
        logs: state.logs
      }),
    }
  )
);
