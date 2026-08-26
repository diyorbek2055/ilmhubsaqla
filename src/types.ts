export type Language = 'uz' | 'ru' | 'en' | 'krill';
export type Theme = 'dark' | 'light' | 'system';

export interface VideoFormat {
  formatId: string;
  quality: string; // '144p' | '240p' | '360p' | '480p' | '720p' | '1080p' | '1440p' | '2160p' | 'audio'
  resolutionLabel: string; // '720p HD', '1080p Full HD', '4K Ultra HD', 'MP3 Audio (320kbps)'
  container: 'mp4' | 'webm' | 'mp3' | 'm4a';
  hasVideo: boolean;
  hasAudio: boolean;
  fileSizeEstimate?: string;
  approxBytes?: number;
  fps?: number;
  url?: string;
  directDownloadUrl?: string;
  isStreamOnly?: boolean;
}

export interface VideoMetadata {
  id: string;
  url: string;
  title: string;
  description?: string;
  thumbnail: string;
  duration: number; // in seconds
  durationFormatted: string;
  author: string;
  authorUrl?: string;
  viewCount?: number;
  uploadDate?: string;
  sourceProvider: 'youtube' | 'vimeo' | 'dailymotion' | 'direct' | 'other';
  formats: VideoFormat[];
}

export type JobStatus = 'queued' | 'processing' | 'completed' | 'failed' | 'expired';

export interface DownloadJob {
  jobId: string;
  videoUrl: string;
  title: string;
  thumbnail: string;
  formatId: string;
  quality: string;
  container: string;
  status: JobStatus;
  progress: number; // 0 - 100
  statusMessage?: string;
  downloadUrl?: string;
  fileSize?: string;
  createdAt: number;
  completedAt?: number;
  error?: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  thumbnail: string;
  url: string;
  quality: string;
  container: string;
  durationFormatted?: string;
  author?: string;
  sourceProvider?: string;
  timestamp: number;
  fileSize?: string;
  downloadUrl?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    errorId?: string;
  };
}

export interface UserPreferences {
  language: Language;
  theme: Theme;
  defaultQuality: string;
  defaultFormat: 'mp4' | 'mp3';
  autoPasteOnFocus: boolean;
  saveHistory: boolean;
}
