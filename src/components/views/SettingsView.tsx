import React, { useState } from 'react';
import { useI18n } from '../../i18n';
import { useTheme } from '../../lib/theme';
import { Language, Theme } from '../../types';
import { getPreferences, savePreferences, clearAllStorage } from '../../lib/storage';
import { Modal } from '../Modal';
import { 
  Settings, 
  Globe, 
  Moon, 
  Sun, 
  Sliders, 
  Trash2, 
  Check, 
  ShieldCheck, 
  Laptop,
  CheckCircle2
} from 'lucide-react';

interface SettingsViewProps {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  onRefreshCounts: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onShowToast, onRefreshCounts }) => {
  const { language, setLanguage, t } = useI18n();
  const { theme, setTheme } = useTheme();
  const [prefs, setPrefs] = useState(() => getPreferences());
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const languages: { code: Language; label: string; full: string }[] = [
    { code: 'uz', label: 'UZ', full: "O'zbekcha (Lotin)" },
    { code: 'ru', label: 'РУ', full: 'Русский' },
    { code: 'en', label: 'EN', full: 'English' },
    { code: 'krill', label: 'КРИЛЛ', full: 'Ўзбекча (Кирилл)' },
  ];

  const handleUpdatePreference = (key: string, value: any) => {
    const updated = savePreferences({ [key]: value });
    setPrefs(updated);
    onShowToast('Settings saved', 'info');
  };

  const handleResetAllData = () => {
    clearAllStorage();
    setPrefs(getPreferences());
    onRefreshCounts();
    onShowToast(t.settings.clearedSuccess, 'success');
  };

  return (
    <div className="w-full max-w-3xl mx-auto py-6 px-4 animate-in fade-in duration-150">
      
      {/* View Header */}
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800 mb-6">
        <div className="flex items-center gap-2">
          <Settings className="w-6 h-6 text-[#1565FF] dark:text-[#3B82F6]" />
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            {t.settings.title}
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          {t.settings.subtitle}
        </p>
      </div>

      <div className="space-y-6">
        
        {/* 1. Language Setting */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#08264A] border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <Globe className="w-5 h-5 text-[#1565FF] dark:text-[#3B82F6]" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {t.settings.language}
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            {t.settings.languageDesc}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {languages.map((l) => {
              const isSelected = language === l.code;
              return (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                    isSelected
                      ? 'border-[#1565FF] dark:border-[#3B82F6] bg-[#1565FF]/10 text-[#1565FF] dark:text-white font-bold ring-2 ring-[#1565FF]/30'
                      : 'border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0B315C] text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <span className="text-sm font-extrabold">{l.label}</span>
                  <span className="text-[11px] opacity-80 mt-0.5">{l.full}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Theme Setting */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#08264A] border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <Moon className="w-5 h-5 text-[#FFC400]" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {t.settings.theme}
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            {t.settings.themeDesc}
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              { id: 'dark' as Theme, label: t.settings.themeDark, icon: Moon, color: 'text-[#FFC400]' },
              { id: 'light' as Theme, label: t.settings.themeLight, icon: Sun, color: 'text-amber-500' },
              { id: 'system' as Theme, label: t.settings.themeSystem, icon: Laptop, color: 'text-slate-500' },
            ].map((th) => {
              const Icon = th.icon;
              const isSelected = theme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setTheme(th.id)}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                    isSelected
                      ? 'border-[#1565FF] dark:border-[#3B82F6] bg-[#1565FF]/10 text-[#1565FF] dark:text-white font-bold ring-2 ring-[#1565FF]/30'
                      : 'border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0B315C] text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-1.5 ${th.color}`} />
                  <span className="text-xs font-semibold">{th.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. History & Storage Preferences */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#08264A] border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <Sliders className="w-5 h-5 text-[#1565FF] dark:text-[#3B82F6]" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {t.settings.saveHistory}
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            {t.settings.saveHistoryDesc}
          </p>

          <div className="flex items-center justify-between py-2">
            <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
              {t.settings.saveHistory}
            </span>
            <input
              type="checkbox"
              checked={prefs.saveHistory}
              onChange={(e) => handleUpdatePreference('saveHistory', e.target.checked)}
              className="w-4 h-4 rounded text-[#1565FF] focus:ring-[#1565FF] cursor-pointer"
            />
          </div>
        </div>

        {/* 4. Reset / Clear Data */}
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-rose-800 dark:text-rose-300">
              {t.settings.clearData}
            </h4>
            <p className="text-xs text-rose-600/80 dark:text-rose-400 mt-0.5">
              {t.settings.clearDataDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsResetModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-colors shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.settings.clearData}</span>
          </button>
        </div>

      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title={t.settings.clearData}
        description="Are you sure you want to reset all history, settings and active download jobs on this browser?"
        confirmText="Reset Everything"
        confirmVariant="danger"
        onConfirm={handleResetAllData}
        cancelText="Cancel"
      />

    </div>
  );
};
