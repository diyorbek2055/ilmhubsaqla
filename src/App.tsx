import React, { useState, useEffect, useCallback } from 'react';
import { I18nProvider, useI18n } from './i18n';
import { ThemeProvider, useTheme } from './lib/theme';
import { Header } from './components/Header';
import { MobileNav } from './components/MobileNav';
import { Footer } from './components/Footer';
import { ToastContainer, ToastMessage } from './components/Toast';
import { HomeView } from './components/views/HomeView';
import { HistoryView } from './components/views/HistoryView';
import { DownloadsView } from './components/views/DownloadsView';
import { SettingsView } from './components/views/SettingsView';
import { AboutView } from './components/views/AboutView';
import { getHistory, getStoredJobs } from './lib/storage';

const MainAppContent: React.FC = () => {
  const { t } = useI18n();
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [historyCount, setHistoryCount] = useState(0);
  const [downloadsCount, setDownloadsCount] = useState(0);
  const [prefilledUrl, setPrefilledUrl] = useState<string | null>(null);

  // Refresh badges counts
  const refreshCounts = useCallback(() => {
    try {
      const hist = getHistory();
      setHistoryCount(hist.length);
      const jobs = getStoredJobs();
      setDownloadsCount(jobs.length);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshCounts();
  }, [refreshCounts]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    const id = 'toast_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleSelectVideoFromHistory = (url: string) => {
    setPrefilledUrl(url);
    setCurrentTab('home');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-200">
      
      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        historyCount={historyCount}
        downloadsCount={downloadsCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {currentTab === 'home' && (
          <HomeView
            initialUrl={prefilledUrl}
            onShowToast={showToast}
            onNavigateTab={setCurrentTab}
            onRefreshCounts={refreshCounts}
          />
        )}

        {currentTab === 'history' && (
          <HistoryView
            onSelectVideoUrl={handleSelectVideoFromHistory}
            onShowToast={showToast}
            onRefreshCounts={refreshCounts}
          />
        )}

        {currentTab === 'downloads' && (
          <DownloadsView
            onShowToast={showToast}
            onRefreshCounts={refreshCounts}
          />
        )}

        {currentTab === 'settings' && (
          <SettingsView
            onShowToast={showToast}
            onRefreshCounts={refreshCounts}
          />
        )}

        {currentTab === 'about' && (
          <AboutView />
        )}
      </main>

      {/* Footer */}
      <Footer onSelectTab={setCurrentTab} />

      {/* Mobile Bottom Navigation */}
      <MobileNav
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        historyCount={historyCount}
        downloadsCount={downloadsCount}
      />

    </div>
  );
};

export default function App() {
  return (
    <I18nProvider>
      <ThemeProvider>
        <MainAppContent />
      </ThemeProvider>
    </I18nProvider>
  );
}
