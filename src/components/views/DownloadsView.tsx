import React, { useState } from 'react';
import { useI18n } from '../../i18n';
import { DownloadJob } from '../../types';
import { getStoredJobs, removeJob } from '../../lib/storage';
import { triggerBrowserDownload } from '../../lib/api';
import { 
  Download, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileVideo, 
  ExternalLink,
  HardDrive
} from 'lucide-react';

interface DownloadsViewProps {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  onRefreshCounts: () => void;
}

export const DownloadsView: React.FC<DownloadsViewProps> = ({
  onShowToast,
  onRefreshCounts,
}) => {
  const { t } = useI18n();
  const [jobs, setJobs] = useState<DownloadJob[]>(() => getStoredJobs());

  const handleRemove = (jobId: string) => {
    removeJob(jobId);
    setJobs(getStoredJobs());
    onRefreshCounts();
    onShowToast('Removed from downloads', 'info');
  };

  const handleDownloadAgain = (job: DownloadJob) => {
    if (job.downloadUrl) {
      triggerBrowserDownload(job.downloadUrl, `ILMHUBSAQLA_${job.title}.${job.container}`);
      onShowToast(t.toast.downloadReady, 'success');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6 px-4 animate-in fade-in duration-150">
      
      {/* View Header */}
      <div className="flex items-center justify-between pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Download className="w-6 h-6 text-[#1565FF] dark:text-[#3B82F6]" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              {t.downloads.title}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.downloads.subtitle}
          </p>
        </div>
      </div>

      {/* Downloads List */}
      <div className="mt-6 space-y-3">
        {jobs.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-[#08264A] rounded-2xl border border-slate-200 dark:border-slate-800 p-8">
            <Download className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              {t.downloads.emptyTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              {t.downloads.emptyDesc}
            </p>
          </div>
        ) : (
          jobs.map((job) => (
            <div
              key={job.jobId}
              className="p-4 rounded-xl bg-white dark:bg-[#08264A] border border-slate-200 dark:border-slate-700/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#1565FF]/10 text-[#1565FF] dark:text-[#3B82F6] flex items-center justify-center shrink-0">
                  <FileVideo className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                    {job.title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-[#0B315C] font-semibold text-slate-700 dark:text-slate-300 uppercase">
                      {job.quality} • {job.container}
                    </span>
                    {job.fileSize && <span>{job.fileSize}</span>}
                    {job.status === 'completed' && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{t.downloads.statusCompleted}</span>
                      </span>
                    )}
                    {job.status === 'processing' && (
                      <span className="inline-flex items-center gap-1 text-[#1565FF] dark:text-[#3B82F6] font-semibold">
                        <Clock className="w-3 h-3 animate-spin" />
                        <span>{t.downloads.statusProcessing}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                {job.downloadUrl && (
                  <button
                    type="button"
                    onClick={() => handleDownloadAgain(job)}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#FFC400] hover:bg-[#FFD21F] text-slate-950 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.downloads.downloadAgain}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRemove(job.jobId)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  aria-label="Remove job"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};
