import React, { useState } from 'react';
import { useI18n } from '../../i18n';
import { UrlInput } from '../UrlInput';
import { VideoCard } from '../VideoCard';
import { FeatureGrid } from '../FeatureGrid';
import { VideoMetadata, VideoFormat } from '../../types';
import { fetchVideoInfo, createDownloadJob, checkJobStatus, triggerBrowserDownload } from '../../lib/api';
import { addToHistory, saveJob } from '../../lib/storage';
import { Sparkles, AlertCircle, ShieldAlert, FileText, CheckCircle2, ArrowRight } from 'lucide-react';

interface HomeViewProps {
  initialUrl?: string | null;
  onShowToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  onNavigateTab: (tab: string) => void;
  onRefreshCounts: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  initialUrl,
  onShowToast,
  onNavigateTab,
  onRefreshCounts,
}) => {
  const { t } = useI18n();
  const [isLoadingInfo, setIsLoadingInfo] = useState(false);
  const [videoData, setVideoData] = useState<VideoMetadata | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadStatusMsg, setDownloadStatusMsg] = useState('');

  // Search & Get Video handler
  const handleSearch = async (url: string) => {
    setIsLoadingInfo(true);
    setErrorMsg(null);
    setVideoData(null);

    try {
      const data = await fetchVideoInfo(url);
      setVideoData(data);
      onShowToast(t.toast.infoLoaded, 'success');
      
      // Auto save to history
      addToHistory({
        title: data.title,
        thumbnail: data.thumbnail,
        url: data.url,
        quality: data.formats[0]?.quality || '720p',
        container: data.formats[0]?.container || 'mp4',
        durationFormatted: data.durationFormatted,
        author: data.author,
        sourceProvider: data.sourceProvider,
        fileSize: data.formats[0]?.fileSizeEstimate,
      });
      onRefreshCounts();
    } catch (err: any) {
      const code = err.code;
      let displayError = t.errors.genericError;
      if (code === 'INVALID_URL') displayError = t.errors.invalidUrl;
      else if (code === 'UNSUPPORTED_PROVIDER') displayError = t.errors.unsupportedProvider;
      else if (code === 'VIDEO_UNAVAILABLE') displayError = t.errors.videoUnavailable;
      else if (code === 'RATE_LIMITED') displayError = t.errors.rateLimited;
      else if (code === 'NETWORK_ERROR') displayError = t.errors.networkError;
      else if (err.message) displayError = err.message;

      setErrorMsg(displayError);
      onShowToast(displayError, 'error');
    } finally {
      setIsLoadingInfo(false);
    }
  };

  // Trigger search if initialUrl is passed
  React.useEffect(() => {
    if (initialUrl && initialUrl.trim()) {
      handleSearch(initialUrl.trim());
    }
  }, [initialUrl]);

  // Download Trigger Handler
  const handleDownload = async (format: VideoFormat) => {
    if (!videoData) return;
    setIsDownloading(true);
    setDownloadProgress(0);
    setDownloadStatusMsg('Starting download...');
    onShowToast('Download starting...', 'info');

    try {
      // 1. Create job on backend
      const job = await createDownloadJob(
        videoData.url,
        format.formatId,
        format.quality,
        format.container,
        videoData.title
      );

      saveJob(job);
      onRefreshCounts();

      // 2. Poll job status until complete
      let pollCount = 0;
      const maxPolls = 300; // 5 minutes at 1 second intervals (for safety limit)
      
      const pollInterval = setInterval(async () => {
        pollCount++;
        
        try {
          const updated = await checkJobStatus(job.jobId);
          saveJob(updated);

          if (updated.progress !== undefined) {
            setDownloadProgress(updated.progress);
          }
          if (updated.statusMessage) {
            setDownloadStatusMsg(updated.statusMessage);
          }

          if (updated.status === 'completed') {
            clearInterval(pollInterval);
            setDownloadProgress(100);
            setDownloadStatusMsg('Download ready');
            
            // Trigger the browser download
            const filename = `ILMHUBSAQLA_${videoData.title.replace(/[/\\?%*:|"<>#\s]/g, '_').substring(0, 50)}.${format.container}`;
            triggerBrowserDownload(updated.downloadUrl, filename);

            onShowToast('Download complete! File is ready.', 'success');
            setTimeout(() => {
              setIsDownloading(false);
              setDownloadProgress(0);
            }, 1500);
          } else if (updated.status === 'failed') {
            clearInterval(pollInterval);
            setIsDownloading(false);
            const failMessage = updated.error || updated.statusMessage || 'Download failed';
            setDownloadStatusMsg(failMessage);
            onShowToast(failMessage, 'error');
          } else if (pollCount > maxPolls) {
            // Safety: Stop polling after 5 minutes
            clearInterval(pollInterval);
            setIsDownloading(false);
            const timeoutMsg = 'Download timeout. Please try again.';
            setDownloadStatusMsg(timeoutMsg);
            onShowToast(timeoutMsg, 'error');
          }
        } catch (err: any) {
          clearInterval(pollInterval);
          setIsDownloading(false);
          const errMsg = err.message || 'Status check failed';
          setDownloadStatusMsg(errMsg);
          onShowToast(errMsg, 'error');
        }
      }, 1000); // Poll every 1 second

    } catch (err: any) {
      setIsDownloading(false);
      const errMsg = err.message || 'Download error';
      setDownloadStatusMsg(errMsg);
      onShowToast(errMsg, 'error');
    }
  };

  return (
    <div className="w-full">
      
      {/* Hero Section */}
      <section className="py-8 sm:py-12 md:py-16 text-center px-4">
        
        {/* Brand Tagline Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1565FF]/10 dark:bg-[#1565FF]/20 border border-[#1565FF]/20 text-[#1565FF] dark:text-[#3B82F6] text-xs sm:text-sm font-bold mb-4 animate-in fade-in zoom-in-95 duration-200">
          <Sparkles className="w-4 h-4 text-[#F59E0B] dark:text-[#FFC400]" />
          <span>ILMHUBSAQLA — {t.brand.tagline}</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-[1.15]">
          {t.hero.title}
        </h1>

        {/* Hero Subtitle */}
        <p className="mt-4 text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-medium">
          {t.hero.subtitle}
        </p>

        {/* Primary URL Input Form */}
        <div className="mt-8">
          <UrlInput 
            onSubmit={handleSearch} 
            isLoading={isLoadingInfo} 
            onShowToast={onShowToast}
          />
        </div>

        {/* Inline Error Message if any */}
        {errorMsg && (
          <div className="max-w-2xl mx-auto mt-4 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm font-medium flex items-center gap-3 text-left animate-in fade-in slide-in-from-top-2 duration-200">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div className="flex-1">
              <span className="font-bold">{t.errors.genericError}: </span>
              {errorMsg}
            </div>
          </div>
        )}

        {/* Video Card result display */}
        {videoData && (
          <VideoCard 
            video={videoData} 
            onDownload={handleDownload}
            isDownloading={isDownloading}
            downloadProgress={downloadProgress}
            downloadStatusMessage={downloadStatusMsg}
            onShowToast={onShowToast}
          />
        )}

      </section>

      {/* Feature Highlights Grid */}
      <section className="py-12 border-t border-slate-200/80 dark:border-slate-800/80 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {t.features.title}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              {t.features.subtitle}
            </p>
          </div>

          <FeatureGrid />
        </div>
      </section>

      {/* Trust & Educational Notice Banner */}
      <section className="py-8 px-4">
        <div className="max-w-4xl mx-auto p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-100 to-slate-50 dark:from-[#0B315C] dark:to-[#08264A] border border-slate-200 dark:border-slate-700/80 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div className="p-3 rounded-xl bg-[#1565FF]/10 text-[#1565FF] dark:text-[#3B82F6] shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.about.legalTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {t.about.legalDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('about')}
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#1565FF] dark:text-[#3B82F6] hover:bg-[#1565FF]/10 transition-colors"
          >
            <span>{t.nav.about}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

    </div>
  );
};
