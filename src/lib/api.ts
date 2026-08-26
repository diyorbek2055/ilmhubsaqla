import { ApiResponse, VideoMetadata, DownloadJob } from '../types';

const API_TIMEOUT = 25000; // 25 seconds
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const getApiUrl = (path: string) => `${API_BASE_URL}${path}`;

export class ApiError extends Error {
  code: string;
  errorId?: string;

  constructor(message: string, code = 'GENERIC_ERROR', errorId?: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.errorId = errorId;
  }
}

/**
 * Validates whether an input string is a supported video URL
 */
export const validateVideoUrl = (rawUrl: string): { isValid: boolean; normalizedUrl: string; errorKey?: string } => {
  const url = rawUrl.trim();
  if (!url) {
    return { isValid: false, normalizedUrl: '', errorKey: 'invalidUrl' };
  }

  // Check valid URI scheme
  try {
    const parsed = new URL(url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`);
    
    // SSRF & local scheme prevention
    const hostname = parsed.hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname.endsWith('.local') ||
      hostname.endsWith('.internal') ||
      parsed.protocol === 'file:' ||
      parsed.protocol === 'ftp:'
    ) {
      return { isValid: false, normalizedUrl: '', errorKey: 'unsupportedProvider' };
    }

    return { isValid: true, normalizedUrl: parsed.toString() };
  } catch {
    return { isValid: false, normalizedUrl: '', errorKey: 'invalidUrl' };
  }
};

/**
 * Fetches video metadata from backend
 */
export const fetchVideoInfo = async (url: string, signal?: AbortSignal): Promise<VideoMetadata> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

  // Link passed signal if provided
  if (signal) {
    signal.addEventListener('abort', () => controller.abort());
  }

  try {
    const res = await fetch(getApiUrl('/api/info'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const data: ApiResponse<VideoMetadata> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      throw new ApiError(
        data.error?.message || 'Failed to retrieve video metadata',
        data.error?.code || 'VIDEO_UNAVAILABLE',
        data.error?.errorId
      );
    }

    return data.data;
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new ApiError('Request timed out. Please check your internet connection.', 'TIMEOUT_ERROR');
    }
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(err.message || 'Network connection failed', 'NETWORK_ERROR');
  }
};

/**
 * Creates a download job or retrieves direct download link
 */
export const createDownloadJob = async (
  videoUrl: string,
  formatId: string,
  quality: string,
  container: string,
  title?: string,
  signal?: AbortSignal
): Promise<DownloadJob> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

  if (signal) {
    signal.addEventListener('abort', () => controller.abort());
  }

  try {
    const res = await fetch(getApiUrl('/api/download'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: videoUrl,
        formatId,
        quality,
        container,
        title,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const data: ApiResponse<DownloadJob> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      throw new ApiError(
        data.error?.message || 'Failed to create download job',
        data.error?.code || 'DOWNLOAD_ERROR',
        data.error?.errorId
      );
    }

    return data.data;
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new ApiError('Request timed out', 'TIMEOUT_ERROR');
    }
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(err.message || 'Download request failed', 'DOWNLOAD_ERROR');
  }
};

/**
 * Polls status of an active download job
 */
export const checkJobStatus = async (jobId: string): Promise<DownloadJob> => {
  try {
    const res = await fetch(getApiUrl(`/api/download/${jobId}/status`), {
      method: 'GET',
    });

    const data: ApiResponse<DownloadJob> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      throw new ApiError(
        data.error?.message || 'Job status unavailable',
        data.error?.code || 'JOB_NOT_FOUND',
        data.error?.errorId
      );
    }

    return data.data;
  } catch (err: any) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.message || 'Status check failed', 'STATUS_ERROR');
  }
};

/**
 * Triggers standard browser download
 */
export const triggerBrowserDownload = (downloadUrl: string, filename: string) => {
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.setAttribute('download', filename);
  link.setAttribute('target', '_blank');
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
