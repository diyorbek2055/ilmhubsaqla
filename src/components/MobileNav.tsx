import React from 'react';
import { useI18n } from '../i18n';
import { Home, History, Download, Settings, Info } from 'lucide-react';

interface MobileNavProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  historyCount?: number;
  downloadsCount?: number;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  currentTab,
  onSelectTab,
  historyCount = 0,
  downloadsCount = 0,
}) => {
  const { t } = useI18n();

  const navItems = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'history', label: t.nav.history, icon: History, count: historyCount },
    { id: 'downloads', label: t.nav.downloads, icon: Download, count: downloadsCount },
    { id: 'settings', label: t.nav.settings, icon: Settings },
    { id: 'about', label: t.nav.about, icon: Info },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#061A33]/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 pb-safe transition-colors">
      <div className="grid grid-cols-5 h-14 items-center px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1 rounded-lg transition-colors ${
                isActive
                  ? 'text-[#1565FF] dark:text-[#3B82F6]'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              aria-label={item.label}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                {item.count !== undefined && item.count > 0 && (
                  <span className="absolute -top-1 -right-2 bg-[#FFC400] text-slate-950 text-[9px] font-bold px-1 py-0.2 rounded-full min-w-[14px] text-center leading-tight">
                    {item.count}
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-medium mt-0.5 leading-tight truncate max-w-full px-1 ${
                isActive ? 'font-bold' : ''
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
