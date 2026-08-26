import { HistoryItem, DownloadJob, UserPreferences } from '../types';

const HISTORY_KEY = 'ilmhubsaqla_history';
const JOBS_KEY = 'ilmhubsaqla_jobs';
const PREFS_KEY = 'ilmhubsaqla_prefs';

const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'uz',
  theme: 'dark',
  defaultQuality: '720p',
  defaultFormat: 'mp4',
  autoPasteOnFocus: false,
  saveHistory: true,
};

export const getPreferences = (): UserPreferences => {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Error reading preferences', e);
  }
  return DEFAULT_PREFERENCES;
};

export const savePreferences = (prefs: Partial<UserPreferences>): UserPreferences => {
  const current = getPreferences();
  const updated = { ...current, ...prefs };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving preferences', e);
  }
  return updated;
};

export const getHistory = (): HistoryItem[] => {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading history', e);
  }
  return [];
};

export const addToHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>): HistoryItem => {
  const prefs = getPreferences();
  const newItem: HistoryItem = {
    ...item,
    id: 'hist_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    timestamp: Date.now(),
  };

  if (!prefs.saveHistory) {
    return newItem;
  }

  try {
    const list = getHistory();
    // Prevent immediate identical duplicates
    const filtered = list.filter(h => h.url !== item.url || h.quality !== item.quality);
    const updated = [newItem, ...filtered].slice(0, 100); // Keep last 100 items
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error adding history', e);
  }
  return newItem;
};

export const deleteHistoryItem = (id: string): void => {
  try {
    const list = getHistory();
    const updated = list.filter(h => h.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error deleting history item', e);
  }
};

export const clearHistory = (): void => {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (e) {
    console.error('Error clearing history', e);
  }
};

export const getStoredJobs = (): DownloadJob[] => {
  try {
    const raw = localStorage.getItem(JOBS_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading stored jobs', e);
  }
  return [];
};

export const saveJob = (job: DownloadJob): void => {
  try {
    const jobs = getStoredJobs();
    const existingIndex = jobs.findIndex(j => j.jobId === job.jobId);
    let updated: DownloadJob[];
    if (existingIndex >= 0) {
      updated = [...jobs];
      updated[existingIndex] = job;
    } else {
      updated = [job, ...jobs].slice(0, 50);
    }
    localStorage.setItem(JOBS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving job', e);
  }
};

export const removeJob = (jobId: string): void => {
  try {
    const jobs = getStoredJobs();
    const updated = jobs.filter(j => j.jobId !== jobId);
    localStorage.setItem(JOBS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error removing job', e);
  }
};

export const clearAllStorage = (): void => {
  try {
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(JOBS_KEY);
    localStorage.removeItem(PREFS_KEY);
  } catch (e) {
    console.error('Error clearing storage', e);
  }
};
