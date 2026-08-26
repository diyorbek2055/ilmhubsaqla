import React from 'react';
import { useI18n } from '../i18n';
import { Logo } from './Logo';
import { ShieldCheck, Heart } from 'lucide-react';

interface FooterProps {
  onSelectTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab }) => {
  const { t } = useI18n();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-[#061A33]/50 backdrop-blur-sm mt-auto pt-8 pb-16 md:pb-8 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-200/80 dark:border-slate-800/80">
          
          {/* Logo & Slogan */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <Logo size={32} />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-sm">
              {t.brand.description}
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <button onClick={() => onSelectTab('home')} className="hover:text-[#1565FF] dark:hover:text-[#FFC400] transition-colors">
              {t.nav.home}
            </button>
            <button onClick={() => onSelectTab('history')} className="hover:text-[#1565FF] dark:hover:text-[#FFC400] transition-colors">
              {t.nav.history}
            </button>
            <button onClick={() => onSelectTab('downloads')} className="hover:text-[#1565FF] dark:hover:text-[#FFC400] transition-colors">
              {t.nav.downloads}
            </button>
            <button onClick={() => onSelectTab('settings')} className="hover:text-[#1565FF] dark:hover:text-[#FFC400] transition-colors">
              {t.nav.settings}
            </button>
            <button onClick={() => onSelectTab('about')} className="hover:text-[#1565FF] dark:hover:text-[#FFC400] transition-colors">
              {t.nav.about}
            </button>
          </div>

        </div>

        {/* Bottom Disclaimer */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 text-center sm:text-left">
          <div>
            © {currentYear} ILMHUBSAQLA. {t.footer.copyright}
          </div>
          <div className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>{t.footer.disclaimer}</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
