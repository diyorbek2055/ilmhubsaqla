import React, { useState, useEffect } from 'react';
import { useI18n } from '../i18n';
import { Clipboard, Search, X, Loader2, Link2, Sparkles } from 'lucide-react';

interface UrlInputProps {
  onSearch?: (url: string) => void;
  onSubmit?: (url: string) => void;
  initialUrl?: string | null;
  isLoading: boolean;
  onShowToast?: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export const UrlInput: React.FC<UrlInputProps> = ({ 
  onSearch, 
  onSubmit, 
  initialUrl, 
  isLoading, 
  onShowToast 
}) => {
  const { t } = useI18n();
  const [url, setUrl] = useState(initialUrl || '');

  useEffect(() => {
    if (initialUrl) {
      setUrl(initialUrl);
    }
  }, [initialUrl]);

  const triggerSearch = (searchUrl: string) => {
    const trimmed = searchUrl.trim();
    if (!trimmed) return;
    if (onSubmit) {
      onSubmit(trimmed);
    } else if (onSearch) {
      onSearch(trimmed);
    }
  };

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          const trimmed = text.trim();
          setUrl(trimmed);
          onShowToast?.(t.toast.copied || 'URL pasted', 'info');
          // If valid URL, trigger search immediately for smooth UX
          if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
            triggerSearch(trimmed);
          }
        }
      } else {
        onShowToast?.(t.errors.clipboardDenied, 'warning');
      }
    } catch {
      onShowToast?.(t.errors.clipboardDenied, 'warning');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSearch(url);
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="relative group">
        <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center bg-white dark:bg-[#08264A] rounded-2xl p-2 sm:p-2.5 border-2 border-slate-200 dark:border-slate-700/80 shadow-lg dark:shadow-[0_8px_30px_rgb(0,0,0,0.35)] focus-within:border-[#1565FF] dark:focus-within:border-[#3B82F6] transition-all gap-2">
          
          {/* URL Icon / Status */}
          <div className="hidden sm:flex items-center pl-3 text-slate-400 dark:text-slate-500">
            <Link2 className="w-5 h-5 text-[#1565FF] dark:text-[#3B82F6]" />
          </div>

          {/* Text Input */}
          <div className="relative flex-1 flex items-center">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={t.hero.inputPlaceholder}
              disabled={isLoading}
              className="w-full pl-3 sm:pl-2 pr-10 py-2.5 text-sm sm:text-base font-medium bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none disabled:opacity-60"
              aria-label="Paste video URL"
              autoComplete="off"
              spellCheck={false}
            />

            {/* Clear Button */}
            {url && (
              <button
                type="button"
                onClick={() => setUrl('')}
                className="absolute right-2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md transition-colors"
                aria-label="Clear URL"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            
            {/* Paste Button */}
            <button
              type="button"
              onClick={handlePaste}
              disabled={isLoading}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-slate-100 dark:bg-[#0B315C] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#0E3D73] transition-colors active:scale-95 disabled:opacity-50"
              aria-label="Paste from clipboard"
            >
              <Clipboard className="w-4 h-4 text-[#1565FF] dark:text-[#FFC400]" />
              <span>{t.hero.pasteBtn}</span>
            </button>

            {/* Get Video CTA Button */}
            <button
              type="submit"
              disabled={isLoading || !url.trim()}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-[#1565FF] hover:bg-[#0D47A1] text-white shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
              aria-label="Get Video"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>{t.hero.processingBtn}</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>{t.hero.getVideoBtn}</span>
                </>
              )}
            </button>

          </div>

        </div>
      </form>

      {/* Supported Platforms Hint */}
      <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-slate-500 dark:text-slate-400 text-center">
        <Sparkles className="w-3.5 h-3.5 text-[#F59E0B] dark:text-[#FFC400]" />
        <span>{t.hero.supportedHint}</span>
      </div>
    </div>
  );
};
