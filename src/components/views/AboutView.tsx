import React from 'react';
import { useI18n } from '../../i18n';
import { Logo } from '../Logo';
import { 
  Info, 
  ShieldCheck, 
  Lock, 
  Globe2, 
  Scale, 
  Smartphone, 
  CheckCircle2, 
  Sparkles,
  ExternalLink 
} from 'lucide-react';

export const AboutView: React.FC = () => {
  const { t } = useI18n();

  return (
    <div className="w-full max-w-3xl mx-auto py-6 px-4 animate-in fade-in duration-150">
      
      {/* Brand Header */}
      <div className="text-center py-6 pb-8 border-b border-slate-200 dark:border-slate-800 mb-8">
        <div className="flex justify-center mb-3">
          <Logo size={48} />
        </div>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          {t.about.version}
        </p>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto mt-2 leading-relaxed">
          {t.about.desc}
        </p>
      </div>

      <div className="space-y-6">
        
        {/* 1. Legal / Responsible Use Notice */}
        <div className="p-5 sm:p-6 rounded-2xl bg-amber-500/5 dark:bg-[#08264A] border border-amber-500/30 dark:border-amber-400/30">
          <div className="flex items-center gap-2.5 mb-2 text-amber-600 dark:text-[#FFC400]">
            <Scale className="w-5 h-5" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {t.about.legalTitle}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.about.legalDesc}
          </p>
        </div>

        {/* 2. Privacy Policy */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#08264A] border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2.5 mb-2 text-[#1565FF] dark:text-[#3B82F6]">
            <Lock className="w-5 h-5" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {t.about.privacyTitle}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.about.privacyDesc}
          </p>
        </div>

        {/* 3. Browser & Device Compatibility */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#08264A] border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2.5 mb-2 text-emerald-600 dark:text-emerald-400">
            <Globe2 className="w-5 h-5" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {t.about.browserSupportTitle}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            {t.about.browserSupportDesc}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {['Chrome / Chromium', 'Apple Safari / iOS', 'Mozilla Firefox', 'Microsoft Edge'].map((b, i) => (
              <div key={i} className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 dark:bg-[#0B315C] text-xs font-medium text-slate-700 dark:text-slate-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
