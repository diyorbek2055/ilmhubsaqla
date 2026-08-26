import React from 'react';
import { useI18n } from '../i18n';
import { Zap, Film, ShieldCheck, Smartphone } from 'lucide-react';

export const FeatureGrid: React.FC = () => {
  const { t } = useI18n();

  const features = [
    {
      icon: Zap,
      title: t.features.fastTitle,
      desc: t.features.fastDesc,
      color: 'text-[#FFC400]',
      bg: 'bg-[#FFC400]/10',
    },
    {
      icon: Film,
      title: t.features.qualityTitle,
      desc: t.features.qualityDesc,
      color: 'text-[#1565FF] dark:text-[#3B82F6]',
      bg: 'bg-[#1565FF]/10',
    },
    {
      icon: ShieldCheck,
      title: t.features.secureTitle,
      desc: t.features.secureDesc,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
    {
      icon: Smartphone,
      title: t.features.devicesTitle,
      desc: t.features.devicesDesc,
      color: 'text-indigo-500',
      bg: 'bg-indigo-500/10',
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto mt-12 mb-6">
      <div className="text-center mb-6">
        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          {t.features.title}
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map((feat, idx) => {
          const Icon = feat.icon;
          return (
            <div
              key={idx}
              className="p-4 rounded-xl bg-white dark:bg-[#08264A] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-[#1565FF]/40 dark:hover:border-[#1E569B] transition-all hover:translate-y-[-2px]"
            >
              <div className={`w-9 h-9 rounded-lg ${feat.bg} ${feat.color} flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                {feat.title}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {feat.desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
