import React, { useState } from 'react';
import { VideoMetadata, VideoFormat } from '../types';
import { useI18n } from '../i18n';
import { 
  Download, 
  Share2, 
  Copy, 
  Check, 
  Clock, 
  User, 
  HardDrive, 
  FileVideo, 
  Music, 
  Loader2,
  ExternalLink,
  Sparkles
} from 'lucide-react';

interface VideoCardProps {
  video: VideoMetadata;
  onDownload: (format: VideoFormat) => void;
  isDownloading: boolean;
  downloadProgress?: number;
  downloadStatusMessage?: string;
  onShowToast?: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  onDownload,
  isDownloading,
  downloadProgress = 0,
  downloadStatusMessage,
  onShowToast,
}) => {
  const { t } = useI18n();
  const [selectedFormatId, setSelectedFormatId] = useState<string>(
    video.formats[0]?.formatId || ''
  );
  const [copied, setCopied] = useState(false);
  const [thumbError, setThumbError] = useState(false);

  const selectedFormat = video.formats.find(f => f.formatId === selectedFormatId) || video.formats[0];

  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(video.url);
      setCopied(true);
      onShowToast?.(t.videoCard.linkCopied, 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onShowToast?.('Could not copy link', 'error');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: video.title,
          text: `Download video with ILMHUBSAQLA: ${video.title}`,
          url: video.url,
        });
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          handleCopyLink();
        }
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto mt-6 bg-white dark:bg-[#08264A] rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-xl overflow-hidden transition-all animate-in fade-in slide-in-from-bottom-4 duration-200">
      
      <div className="p-4 sm:p-6 flex flex-col md:flex-row gap-5 items-start">
        
        {/* 16:9 Responsive Thumbnail */}
        <div className="relative w-full md:w-64 aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-[#0B315C] shrink-0 border border-slate-200/60 dark:border-slate-700/50">
          <img
            src={thumbError ? (video as any).fallbackThumbnail || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80' : video.thumbnail}
            alt={video.title}
            onError={() => setThumbError(true)}
            className="w-full h-full object-cover"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          
          {/* Duration Badge */}
          {video.durationFormatted && (
            <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-sm text-white text-xs font-mono font-medium flex items-center gap-1 shadow-sm">
              <Clock className="w-3 h-3 text-[#FFC400]" />
              <span>{video.durationFormatted}</span>
            </div>
          )}

          {/* Provider Badge */}
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#1565FF]/90 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
            {video.sourceProvider}
          </div>
        </div>

        {/* Video Information & Selection */}
        <div className="flex-1 w-full flex flex-col justify-between min-h-[160px]">
          
          <div>
            {/* Title */}
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug line-clamp-2" title={video.title}>
              {video.title}
            </h2>

            {/* Author / Channel */}
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5 font-medium">
                <User className="w-3.5 h-3.5 text-[#1565FF] dark:text-[#3B82F6]" />
                <span className="truncate max-w-[200px]">{video.author}</span>
              </div>

              {selectedFormat?.fileSizeEstimate && (
                <div className="flex items-center gap-1.5 font-mono text-slate-600 dark:text-slate-300">
                  <HardDrive className="w-3.5 h-3.5 text-[#F59E0B] dark:text-[#FFC400]" />
                  <span>{selectedFormat.fileSizeEstimate}</span>
                </div>
              )}
            </div>

            {/* Video Description */}
            {video.description && (
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed bg-slate-50 dark:bg-[#0B315C]/60 p-2 rounded-lg border border-slate-100 dark:border-slate-700/40">
                {video.description}
              </p>
            )}
          </div>

          {/* Format & Quality Selector Form */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              {/* Quality & Format Dropdown */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {t.videoCard.quality} & {t.videoCard.format}
                </label>
                <div className="relative">
                  <select
                    value={selectedFormatId}
                    onChange={(e) => setSelectedFormatId(e.target.value)}
                    disabled={isDownloading}
                    className="w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-slate-50 dark:bg-[#0B315C] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1565FF] transition-all cursor-pointer disabled:opacity-60"
                    aria-label="Select format and quality"
                  >
                    {video.formats.map((f) => (
                      <option key={f.formatId} value={f.formatId} className="bg-white dark:bg-[#08264A]">
                        {f.resolutionLabel} ({f.container.toUpperCase()}) {f.fileSizeEstimate ? `— ${f.fileSizeEstimate}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Action Buttons: Download + Share */}
              <div className="flex items-end gap-2">
                
                {/* Main Download CTA Button */}
                <button
                  type="button"
                  onClick={() => selectedFormat && onDownload(selectedFormat)}
                  disabled={isDownloading || !selectedFormat}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#FFC400] hover:bg-[#FFD21F] text-slate-950 shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-60 disabled:pointer-events-none"
                  aria-label="Download video"
                >
                  {isDownloading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                      <span>{downloadStatusMessage || t.videoCard.processingBtn}</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 stroke-[2.5]" />
                      <span>{t.videoCard.downloadBtn}</span>
                    </>
                  )}
                </button>

                {/* Share Button */}
                <button
                  type="button"
                  onClick={handleShare}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B315C] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0E3D73] transition-colors"
                  aria-label="Share video"
                  title="Share"
                >
                  <Share2 className="w-4 h-4" />
                </button>

                {/* Copy Link Button */}
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B315C] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0E3D73] transition-colors"
                  aria-label="Copy link"
                  title="Copy link"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>

              </div>

            </div>

            {/* Active Progress Bar if downloading */}
            {isDownloading && (
              <div className="mt-3 w-full">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  <span>{downloadStatusMessage || t.videoCard.downloadingBtn}</span>
                  {downloadProgress > 0 && <span>{downloadProgress}%</span>}
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-[#0B315C] overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#1565FF] to-[#FFC400] transition-all duration-300 rounded-full"
                    style={{ width: `${downloadProgress > 0 ? downloadProgress : 65}%` }}
                    role="progressbar"
                    aria-valuenow={downloadProgress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  />
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
