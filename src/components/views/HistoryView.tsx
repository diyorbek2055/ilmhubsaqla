import React, { useState } from 'react';
import { useI18n } from '../../i18n';
import { HistoryItem } from '../../types';
import { getHistory, deleteHistoryItem, clearHistory } from '../../lib/storage';
import { Modal } from '../Modal';
import { 
  History, 
  Search, 
  Trash2, 
  Download, 
  Clock, 
  ExternalLink, 
  HardDrive, 
  FileVideo,
  User,
  ArrowRight
} from 'lucide-react';

interface HistoryViewProps {
  onSelectVideoUrl: (url: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  onRefreshCounts: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  onSelectVideoUrl,
  onShowToast,
  onRefreshCounts,
}) => {
  const { t } = useI18n();
  const [historyList, setHistoryList] = useState<HistoryItem[]>(() => getHistory());
  const [searchQuery, setSearchQuery] = useState('');
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  const filtered = historyList.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.author && item.author.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleDeleteItem = (id: string) => {
    deleteHistoryItem(id);
    setHistoryList(getHistory());
    onRefreshCounts();
    onShowToast('Item removed from history', 'info');
  };

  const handleClearAll = () => {
    clearHistory();
    setHistoryList([]);
    onRefreshCounts();
    onShowToast('History cleared', 'info');
  };

  const formatDate = (timestamp: number) => {
    try {
      const d = new Date(timestamp);
      return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6 px-4 animate-in fade-in duration-150">
      
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-6 h-6 text-[#1565FF] dark:text-[#3B82F6]" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              {t.history.title}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.history.subtitle}
          </p>
        </div>

        {historyList.length > 0 && (
          <button
            type="button"
            onClick={() => setIsClearModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 hover:bg-rose-100 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.history.clearAll}</span>
          </button>
        )}
      </div>

      {/* Search Input if items exist */}
      {historyList.length > 0 && (
        <div className="mt-4 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.history.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-white dark:bg-[#08264A] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1565FF]"
          />
        </div>
      )}

      {/* History List */}
      <div className="mt-6 space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-[#08264A] rounded-2xl border border-slate-200 dark:border-slate-800 p-8">
            <History className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              {t.history.emptyTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              {t.history.emptyDesc}
            </p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-[#08264A] border border-slate-200 dark:border-slate-700/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-[#1565FF]/50 transition-all"
            >
              {/* Thumbnail + Details */}
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-20 sm:w-24 aspect-video rounded-lg object-cover bg-slate-100 dark:bg-[#0B315C] shrink-0 border border-slate-200/60 dark:border-slate-700/40"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate" title={item.title}>
                    {item.title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {item.author && (
                      <span className="truncate max-w-[120px] font-medium">{item.author}</span>
                    )}
                    <span className="px-1.5 py-0.2 rounded bg-[#1565FF]/10 text-[#1565FF] dark:text-[#3B82F6] font-semibold">
                      {item.quality} • {item.container.toUpperCase()}
                    </span>
                    <span>{formatDate(item.timestamp)}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onSelectVideoUrl(item.url)}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#FFC400] hover:bg-[#FFD21F] text-slate-950 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.history.redownload}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteItem(item.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  aria-label="Delete history item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        title={t.history.confirmClearTitle}
        description={t.history.confirmClearDesc}
        confirmText={t.history.confirm}
        confirmVariant="danger"
        onConfirm={handleClearAll}
        cancelText={t.history.cancel}
      />

    </div>
  );
};
