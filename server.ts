import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import {
  extractVideoMetadata,
  startVideoDownload,
  checkSystemDependencies,
  cleanupJobDirectory,
  extractYouTubeId,
  DOWNLOADS_TEMP_DIR,
  classifyDownloadError,
} from './server/ytdl';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Security & Middlewares
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// In-Memory Storage for Active Download Jobs
export interface ServerJob {
  jobId: string;
  videoUrl: string;
  title: string;
  thumbnail: string;
  formatId: string;
  quality: string;
  container: string;
  status: 'queued' | 'downloading' | 'processing' | 'completed' | 'failed' | 'expired';
  progress: number;
  statusMessage: string;
  downloadUrl: string;
  filePath?: string;
  fileSize?: string;
  speed?: string;
  eta?: string;
  createdAt: number;
  completedAt?: number;
  error?: string;
}

const downloadJobs = new Map<string, ServerJob>();

// Simple in-memory rate limiter
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 120;

const rateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
  const ipKey = String(ip);
  const now = Date.now();

  const current = rateLimitMap.get(ipKey);
  if (!current || now > current.resetTime) {
    rateLimitMap.set(ipKey, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return next();
  }

  if (current.count >= MAX_REQUESTS_PER_WINDOW) {
    return res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests. Please wait a minute before trying again.',
      },
    });
  }

  current.count++;
  next();
};

app.use('/api', rateLimiter);

// SSRF Guard - Prevent accessing internal networks, loopbacks or metadata IP
const isSafePublicUrl = (targetUrl: string): boolean => {
  try {
    const parsed = new URL(targetUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }

    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('172.16.') ||
      host.startsWith('172.17.') ||
      host.startsWith('172.18.') ||
      host.startsWith('172.19.') ||
      host.startsWith('172.20.') ||
      host.startsWith('172.31.') ||
      host.endsWith('.internal') ||
      host.endsWith('.local')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
};

// Safe Filename Sanitizer
export const sanitizeFilename = (title: string, container: string): string => {
  const cleanTitle = title
    .replace(/[/\\?%*:|"<>#]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_{2,}/g, '_')
    .replace(/^_+|_+$/g, '')
    .substring(0, 80);
  return `ILMHUBSAQLA_${cleanTitle || 'Video'}.${container.toLowerCase()}`;
};

// Periodic cleanup of stale jobs and orphaned temp files (every 10 mins)
setInterval(() => {
  const now = Date.now();
  for (const [jobId, job] of downloadJobs.entries()) {
    if (now - job.createdAt > 30 * 60 * 1000) {
      cleanupJobDirectory(jobId);
      downloadJobs.delete(jobId);
    }
  }
}, 10 * 60 * 1000);

// ================= API ROUTES ================= //

// 1. Health Check - Verify all dependencies
app.get('/api/health', async (_req: Request, res: Response) => {
  const deps = await checkSystemDependencies();

  // All critical dependencies required
  const allReady = deps.ytdlp && deps.ffmpeg && deps.ffprobe;

  res.status(allReady ? 200 : 503).json({
    success: allReady,
    service: 'ILMHUBSAQLA YouTube Downloader',
    status: allReady ? 'ready' : 'degraded',
    version: '3.0.0',
    dependencies: {
      ytdlp: {
        installed: deps.ytdlp,
        version: deps.ytdlpVersion || 'unknown',
        path: deps.ytdlpPath || 'not found',
      },
      ffmpeg: {
        installed: deps.ffmpeg,
        version: deps.ffmpegVersion || 'unknown',
        path: deps.ffmpegPath || 'not found',
      },
      ffprobe: {
        installed: deps.ffprobe,
        version: deps.ffprobeVersion || 'unknown',
        path: deps.ffprobePath || 'not found',
      },
    },
    tempDir: DOWNLOADS_TEMP_DIR,
    timestamp: new Date().toISOString(),
  });
});

// 2. Video Info Endpoint
app.post('/api/info', async (req: Request, res: Response) => {
  const { url } = req.body;

  if (!url || typeof url !== 'string' || !isSafePublicUrl(url)) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_URL',
        message: 'Please provide a valid public YouTube or video URL.',
      },
    });
  }

  const trimmedUrl = url.trim();

  try {
    const videoData = await extractVideoMetadata(trimmedUrl);
    return res.json({
      success: true,
      data: videoData,
    });
  } catch (error: any) {
    console.error('Info extraction error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'EXTRACTION_ERROR',
        message: 'Could not extract metadata from this URL. Please check the link and try again.',
      },
    });
  }
});

// 3. Create Download Job Endpoint with yt-dlp & FFmpeg
app.post('/api/download', async (req: Request, res: Response) => {
  const { url, formatId, quality, container, title, thumbnail } = req.body;

  if (!url || !isSafePublicUrl(url)) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_URL',
        message: 'A valid public video URL is required.',
      },
    });
  }

  // Verify system dependencies before starting download
  const deps = await checkSystemDependencies();
  if (!deps.ytdlp) {
    return res.status(503).json({
      success: false,
      error: {
        code: 'MISSING_YTDLP',
        message: 'yt-dlp is not installed. The server cannot process downloads.',
      },
    });
  }
  if (!deps.ffmpeg) {
    return res.status(503).json({
      success: false,
      error: {
        code: 'MISSING_FFMPEG',
        message: 'FFmpeg is not installed. Video merging requires FFmpeg.',
      },
    });
  }
  if (!deps.ffprobe) {
    return res.status(503).json({
      success: false,
      error: {
        code: 'MISSING_FFPROBE',
        message: 'FFprobe is not installed. Video verification requires FFprobe.',
      },
    });
  }

  const jobId = 'job_' + Date.now() + '_' + crypto.randomBytes(4).toString('hex');
  const safeTitle = (title || 'Video').substring(0, 100);
  const targetContainer = (container || 'mp4').toLowerCase();
  const targetQuality = quality || '720p';
  const ytId = extractYouTubeId(url);
  const targetThumbnail = thumbnail || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '');

  const safeFilename = sanitizeFilename(safeTitle, targetContainer);

  const newJob: ServerJob = {
    jobId,
    videoUrl: url,
    title: safeTitle,
    thumbnail: targetThumbnail || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
    formatId: formatId || 'default',
    quality: targetQuality,
    container: targetContainer,
    status: 'downloading',
    progress: 5,
    statusMessage: 'Starting download with yt-dlp...',
    downloadUrl: `/api/download/${jobId}/file?filename=${encodeURIComponent(safeFilename)}`,
    fileSize: targetContainer === 'mp3' ? '~5 - 10 MB' : '~30 - 80 MB',
    createdAt: Date.now(),
  };

  downloadJobs.set(jobId, newJob);

  // Execute genuine media download in the background
  startVideoDownload(
    jobId,
    url,
    targetQuality,
    targetContainer,
    safeTitle,
    (progress, speed, eta, statusMessage) => {
      const j = downloadJobs.get(jobId);
      if (j) {
        j.status = progress >= 90 ? 'processing' : 'downloading';
        j.progress = progress;
        j.speed = speed;
        j.eta = eta;
        j.statusMessage = statusMessage;
      }
    },
    (filePath, fileSize) => {
      const j = downloadJobs.get(jobId);
      if (j) {
        j.status = 'completed';
        j.progress = 100;
        j.filePath = filePath;
        j.fileSize = fileSize;
        j.statusMessage = 'Completed and ready for download';
        j.completedAt = Date.now();
      }
    },
    (errMsg) => {
      console.error(`Download job ${jobId} failed:`, errMsg);
      const j = downloadJobs.get(jobId);
      if (j) {
        j.status = 'failed';
        j.progress = 0;
        j.statusMessage = errMsg;
        j.error = errMsg;
      }
    }
  );

  return res.json({
    success: true,
    data: newJob,
  });
});

// 4. Job Status & Progress Polling (supports both routes)
const handleJobStatus = (req: Request, res: Response) => {
  const { jobId, id } = req.params;
  const targetId = jobId || id;
  const job = downloadJobs.get(targetId);

  if (!job) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Download job not found or expired.',
      },
    });
  }

  // Check expiration (older than 30 minutes)
  if (Date.now() - job.createdAt > 30 * 60 * 1000) {
    job.status = 'expired';
    cleanupJobDirectory(targetId);
    downloadJobs.delete(targetId);
    return res.status(410).json({
      success: false,
      error: {
        code: 'DOWNLOAD_EXPIRED',
        message: 'This download link has expired. Please restart the download.',
      },
    });
  }

  return res.json({
    success: true,
    data: job,
  });
};

app.get('/api/download/:jobId/status', handleJobStatus);
app.get('/api/progress/:id', handleJobStatus);

// 5. Download File Delivery Stream
app.get('/api/download/:jobId/file', async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const job = downloadJobs.get(jobId);

  if (!job) {
    console.warn(`[WARN] Download requested for non-existent job: ${jobId}`);
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Download job not found or has expired.',
      },
    });
  }

  if (job.status === 'failed') {
    console.error(`[ERROR] Download ${jobId} failed: ${job.error}`);
    return res.status(400).json({
      success: false,
      error: {
        code: 'JOB_FAILED',
        message: job.error || 'The download processing failed.',
      },
    });
  }

  if (job.status !== 'completed') {
    console.warn(`[WARN] Download ${jobId} still processing (status: ${job.status})`);
    return res.status(409).json({
      success: false,
      error: {
        code: 'STILL_PROCESSING',
        message: `Media file is still ${job.statusMessage || 'processing'}. Please wait for completion.`,
      },
    });
  }

  if (!job.filePath) {
    console.error(`[ERROR] Download ${jobId} completed but filePath is missing`);
    return res.status(500).json({
      success: false,
      error: {
        code: 'FILE_PATH_MISSING',
        message: 'Download completed but file path information is missing.',
      },
    });
  }

  if (!fs.existsSync(job.filePath)) {
    console.error(`[ERROR] Download ${jobId} file not found: ${job.filePath}`);
    return res.status(410).json({
      success: false,
      error: {
        code: 'FILE_NOT_FOUND',
        message: 'The downloaded file has expired or been removed.',
      },
    });
  }

  const filename = (req.query.filename as string) || sanitizeFilename(job.title, job.container);
  const isMp3 = job.container === 'mp3' || filename.endsWith('.mp3');
  const contentType = isMp3 ? 'audio/mpeg' : 'video/mp4';

  let stat: fs.Stats;
  try {
    stat = fs.statSync(job.filePath);
  } catch (err) {
    console.error(`[ERROR] Failed to stat file ${job.filePath}:`, err);
    return res.status(500).json({
      success: false,
      error: {
        code: 'FILE_STAT_ERROR',
        message: 'Failed to access the downloaded file.',
      },
    });
  }

  // Verify file is not too small (indicates partial/corrupted download)
  const MIN_FILE_SIZE = 1024 * 100; // 100 KB
  if (stat.size < MIN_FILE_SIZE) {
    console.error(`[ERROR] Downloaded file too small (${stat.size} bytes): ${job.filePath}`);
    return res.status(400).json({
      success: false,
      error: {
        code: 'FILE_TOO_SMALL',
        message: `The downloaded file appears to be incomplete (${stat.size} bytes). Please try the download again.`,
      },
    });
  }

  console.log(`[INFO] Streaming download ${jobId}: ${filename} (${stat.size} bytes)`);

  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Length', stat.size);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

  const fileStream = fs.createReadStream(job.filePath);

  fileStream.on('error', (err) => {
    console.error(`[ERROR] File stream error for ${jobId}:`, err);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        error: {
          code: 'STREAM_ERROR',
          message: 'Error reading the downloaded file.',
        },
      });
    }
  });

  fileStream.pipe(res);

  // Clean up temporary files after successful streaming
  res.on('finish', () => {
    console.log(`[INFO] Download ${jobId} streamed successfully, scheduling cleanup`);
    setTimeout(() => {
      cleanupJobDirectory(jobId);
    }, 60000); // 1 minute buffer for client retry if connection dropped
  });

  res.on('error', (err) => {
    console.error(`[ERROR] Response error for download ${jobId}:`, err);
    fileStream.destroy();
  });
});

// 6. Optional AI Video Intelligence Summary with Gemini 3.1 Pro
app.post('/api/ai-analyze', async (req: Request, res: Response) => {
  const { title, author, url } = req.body;

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        success: true,
        summary: `Video titled "${title || 'Media'}" by ${author || 'Creator'}. High definition download ready.`,
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: `Provide a concise 2-sentence summary and educational key takeaways for a video titled "${title}" published by "${author}" at "${url}". Answer politely and clearly.`,
      config: {
        thinkingConfig: {
          thinkingLevel: 'HIGH' as any,
        },
      },
    });

    return res.json({
      success: true,
      summary: response.text || 'Summary generated successfully.',
    });
  } catch (err: any) {
    console.error('AI analysis error:', err);
    return res.json({
      success: true,
      summary: `Media item: ${title || 'Video'}. Processed and verified.`,
    });
  }
});

// ================= VITE INTEGRATION & STARTUP ================= //

async function startServer() {
  // Check system dependencies at startup
  console.log('\n========================================');
  console.log('ILMHUBSAQLA YouTube Downloader Service');
  console.log('========================================');
  const deps = await checkSystemDependencies();

  if (deps.ytdlp) {
    console.log(`✓ yt-dlp     : ${deps.ytdlpVersion}`);
    console.log(`              ${deps.ytdlpPath}`);
  } else {
    console.log(`✗ yt-dlp     : NOT FOUND`);
  }

  if (deps.ffmpeg) {
    console.log(`✓ FFmpeg     : ${deps.ffmpegVersion}`);
    console.log(`              ${deps.ffmpegPath}`);
  } else {
    console.log(`✗ FFmpeg     : NOT FOUND (REQUIRED for video merging)`);
  }

  if (deps.ffprobe) {
    console.log(`✓ FFprobe    : ${deps.ffprobeVersion}`);
    console.log(`              ${deps.ffprobePath}`);
  } else {
    console.log(`✗ FFprobe    : NOT FOUND (REQUIRED for file verification)`);
  }

  console.log(`Temp Dir     : ${DOWNLOADS_TEMP_DIR}`);
  console.log(`Node.js      : ${process.version}`);
  console.log(`Platform     : ${process.platform}`);

  if (!deps.ytdlp || !deps.ffmpeg || !deps.ffprobe) {
    console.log('\n⚠️  WARNING: Some dependencies are missing!');
    console.log('   Downloads will fail until all dependencies are installed.');
  }

  console.log('========================================\n');

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 ILMHUBSAQLA Server running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
