import React, { useState } from 'react';
import { Logo } from './Logo';
import { useI18n } from '../i18n';
import { useTheme } from '../lib/theme';
import { Language } from '../types';
import { 
  Sun, 
  Moon, 
  Globe, 
  Home, 
  History, 
  Download, 
  Settings, 
  Info,
  ChevronDown
} from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  historyCount?: number;
  downloadsCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  historyCount = 0,
  downloadsCount = 0,
}) => {
  const { language, setLanguage, t } = useI18n();
  const { theme, setTheme, isDark } = useTheme();
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const languages: { code: Language; label: string; flag: string }[] = [
    { code: 'uz', label: 'UZ', flag: "O'zbek" },
    { code: 'ru', label: 'РУ', flag: 'Русский' },
    { code: 'en', label: 'EN', flag: 'English' },
    { code: 'krill', label: 'КРИЛЛ', flag: 'Ўзбек' },
  ];

  const currentLangObj = languages.find(l => l.code === language) || languages[0];

  const navItems = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'history', label: t.nav.history, icon: History, count: historyCount },
    { id: 'downloads', label: t.nav.downloads, icon: Download, count: downloadsCount },
    { id: 'settings', label: t.nav.settings, icon: Settings },
    { id: 'about', label: t.nav.about, icon: Info },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#061A33]/90 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <button 
          onClick={() => onSelectTab('home')}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1565FF] rounded-xl p-1 -m-1"
          aria-label="ILMHUBSAQLA Home"
        >
          <Logo size={36} />
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5 bg-slate-100 dark:bg-[#08264A] p-1 rounded-xl border border-slate-200/60 dark:border-slate-800">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`relative flex items-center gap-2 px-3.5 py-1.5 text-sm font-medium rounded-lg transition-all ${
                  isActive
                    ? 'bg-[#1565FF] text-white shadow-sm font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-[#0B315C]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.count !== undefined && item.count > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold leading-none ${
                    isActive ? 'bg-[#FFC400] text-slate-950' : 'bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Header Actions: Language & Theme */}
        <div className="flex items-center gap-2">
          
          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#08264A] text-slate-700 dark:text-slate-200 hover:border-[#1565FF] dark:hover:border-[#3B82F6] transition-colors focus:outline-none"
              aria-label="Change language"
              aria-expanded={langMenuOpen}
            >
              <Globe className="w-3.5 h-3.5 text-[#1565FF] dark:text-[#3B82F6]" />
              <span>{currentLangObj.label}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {langMenuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setLangMenuOpen(false)} 
                />
                <div className="absolute right-0 mt-2 w-36 py-1.5 rounded-xl bg-white dark:bg-[#08264A] border border-slate-200 dark:border-slate-700 shadow-xl z-20 animate-in fade-in zoom-in-95 duration-100">
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLanguage(l.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-xs text-left font-medium transition-colors ${
                        language === l.code
                          ? 'bg-[#1565FF]/10 text-[#1565FF] dark:text-[#3B82F6] font-bold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0B315C]'
                      }`}
                    >
                      <span>{l.flag}</span>
                      <span className="text-[10px] uppercase font-bold text-slate-400">{l.label}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#08264A] text-slate-700 dark:text-slate-200 hover:text-[#1565FF] dark:hover:text-[#FFC400] hover:border-[#1565FF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1565FF]"
            aria-label="Toggle dark mode"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[#FFC400]" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

        </div>

      </div>
    </header>
  );
};
