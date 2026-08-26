# Installation & Setup Guide - ILMHUBSAQLA YouTube Downloader

## Prerequisites

Before running the application, you need to install the required system dependencies:

### 1. Install yt-dlp

**Windows (PowerShell as Admin):**
```powershell
pip install -U yt-dlp
# Verify installation
yt-dlp --version
```

**macOS:**
```bash
brew install yt-dlp
# Verify installation
yt-dlp --version
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install yt-dlp
# Or via Python:
pip install yt-dlp
yt-dlp --version
```

### 2. Install FFmpeg (Required for video/audio merging)

**Windows:**
Option A: Using Chocolatey (Admin PowerShell)
```powershell
choco install ffmpeg
```

Option B: Manual download from https://ffmpeg.org/download.html
- Extract to `C:\Program Files\ffmpeg`
- Add `C:\Program Files\ffmpeg\bin` to Windows PATH

Option C: Using Python
```powershell
pip install ffmpeg-python
```

**macOS:**
```bash
brew install ffmpeg
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install ffmpeg
```

**Verify Installation:**
```bash
ffmpeg -version
ffprobe -version
```

### 3. Verify All Dependencies

After installation, run the application once to verify everything is detected:

```bash
npm run dev
```

Look for the startup message:
```
========================================
✓ yt-dlp     : yt-dlp ... 
  (path shown)
✓ FFmpeg     : ffmpeg version ...
  (path shown)
✓ FFprobe    : ffprobe version ...
  (path shown)
========================================
```

If you see ✗ (X marks) for any dependency, that dependency is not installed correctly.

---

## Setup Steps

### 1. Install Node.js Dependencies

```bash
cd d:\webilmhubsaqla
npm install
```

This installs all npm packages required by the project.

### 2. Build the Project

```bash
npm run build
```

This compiles:
- TypeScript → JavaScript
- React components → optimized bundle
- Generates `dist/` folder for production

### 3. Development Server

To test locally:

```bash
npm run dev
```

This starts:
- Backend API on `http://localhost:3000`
- Frontend development server with hot reload
- Vite development environment

### 4. Production Deployment

After building, deploy:
- `dist/index.html` - Frontend static files
- `dist/server.cjs` - Backend bundle
- Install dependencies on target machine

Run on production:
```bash
node dist/server.cjs
```

---

## Testing the Application

### Test 1: Health Check

Verify dependencies are detected:

```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "success": true,
  "status": "ready",
  "dependencies": {
    "ytdlp": { "installed": true, "version": "...", "path": "..." },
    "ffmpeg": { "installed": true, "version": "...", "path": "..." },
    "ffprobe": { "installed": true, "version": "...", "path": "..." }
  }
}
```

### Test 2: Metadata Extraction

Get video information:

```bash
curl -X POST http://localhost:3000/api/info \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.youtube.com/watch?v=dQw4w9WgXcQ"}'
```

Expected response:
```json
{
  "success": true,
  "data": {
    "id": "dQw4w9WgXcQ",
    "title": "Rick Astley - Never Gonna Give You Up",
    "author": "Rick Astley",
    "durationFormatted": "03:32",
    "thumbnail": "https://i.ytimg.com/vi/...",
    "description": "...",
    "formats": [
      { "quality": "1080p", "container": "mp4", ... },
      { "quality": "720p", "container": "mp4", ... },
      ...
    ]
  }
}
```

### Test 3: Download a Video

Start a download:

```bash
curl -X POST http://localhost:3000/api/download \
  -H "Content-Type: application/json" \
  -d '{
    "url":"https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "quality":"360p",
    "container":"mp4",
    "title":"Rick Astley - Never Gonna Give You Up"
  }'
```

Expected response:
```json
{
  "success": true,
  "data": {
    "jobId": "job_1724598412345_abc123def456",
    "status": "downloading",
    "progress": 5,
    "statusMessage": "Starting download with yt-dlp..."
  }
}
```

### Test 4: Monitor Download Progress

Poll the job status (replace `job_...` with actual jobId):

```bash
curl http://localhost:3000/api/download/job_1724598412345_abc123def456/status
```

Progress updates:
```json
{
  "success": true,
  "data": {
    "status": "downloading",
    "progress": 25,
    "statusMessage": "Downloading: 25%",
    "speed": "3.2 MiB/s",
    "eta": "00:45"
  }
}
```

Eventually:
```json
{
  "success": true,
  "data": {
    "status": "completed",
    "progress": 100,
    "statusMessage": "Completed and ready for download",
    "fileSize": "12.5 MB"
  }
}
```

### Test 5: Download the Final File

Once status is `completed`, download the file:

```bash
curl http://localhost:3000/api/download/job_1724598412345_abc123def456/file \
  -o "video.mp4"
```

The file should:
- Be playable in any video player
- Have both video and audio streams
- Be the requested resolution
- Have realistic file size (not 10 KB)

### Test 6: Use the Web Interface

Open in browser:
```
http://localhost:3000
```

1. Paste a YouTube URL
2. Click "Analyze Video"
3. Select quality (360p/480p/720p/1080p) and format (MP4/MP3)
4. Click "Download"
5. Watch progress bar
6. Download completes when status says "Download ready"

---

## Environment Variables (Optional)

Create `.env` file in project root for custom settings:

```env
# Custom binary paths (leave empty to auto-detect)
YTDLP_PATH="/usr/local/bin/yt-dlp"
FFMPEG_PATH="/usr/local/bin/ffmpeg"
FFPROBE_PATH="/usr/local/bin/ffprobe"

# Server configuration
PORT=3000

# API configuration
GEMINI_API_KEY="your-key-here"  # For AI video summaries

# Download settings
MAX_CONCURRENT_DOWNLOADS=2
JOB_TTL_MINUTES=30
```

---

## Troubleshooting

### "yt-dlp: not found"

**Solution:** Install yt-dlp and ensure it's in PATH
```bash
pip install -U yt-dlp
# Test
yt-dlp --version
```

### "FFmpeg: not found"

**Solution:** Install FFmpeg
- Windows: `choco install ffmpeg` or manual installation
- macOS: `brew install ffmpeg`
- Linux: `sudo apt-get install ffmpeg`

### "FFMPEG_NOT_FOUND" error when downloading

**Solution:** Ensure FFmpeg and FFprobe are installed
```bash
ffmpeg -version
ffprobe -version
```

### "YouTube requires sign-in or security verification"

**This is legitimate YouTube restriction**, not a bug. Try:
1. Different public video (not age-restricted, not private)
2. Video from different channel
3. Use authenticated account (requires cookies setup)

### "Downloaded file is too small"

**Solution:** Download failed mid-stream
- Check error message in logs
- Try different quality/format
- Check if video is actually downloadable with: `yt-dlp -F <url>`

### Port 3000 already in use

**Solution:** Change port in `server.ts` or .env
```env
PORT=3001
```

---

## Best Practices

### For Production Deployment

1. **Keep dependencies updated:**
   ```bash
   pip install -U yt-dlp ffmpeg-python
   ```

2. **Monitor disk space:**
   - Temporary files stored in system temp directory
   - Clean up old downloads: check temp folder regularly
   - Set reasonable TTL: `JOB_TTL_MINUTES=30`

3. **Use reverse proxy (nginx):**
   ```nginx
   server {
     listen 80;
     server_name yourdomain.com;
     
     location / {
       proxy_pass http://localhost:3000;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
     }
   }
   ```

4. **Enable HTTPS:**
   - Use Let's Encrypt for free SSL certificates
   - Never send authentication credentials over HTTP

5. **Monitor logs:**
   - Redirect stderr/stdout to file
   - Monitor for [ERROR] classifications
   - Alert on authentication/bot check failures

### For Development

1. **Run with debug logging:**
   ```bash
   DEBUG=* npm run dev
   ```

2. **Test with small files first:**
   - Use short videos (< 10 minutes)
   - Test 360p before 1080p
   - Monitor memory usage

3. **Check formatting:**
   ```bash
   npx tsc --noEmit  # TypeScript check
   npm run build      # Full production build
   ```

---

## Support Resources

- **yt-dlp:** https://github.com/yt-dlp/yt-dlp
- **FFmpeg:** https://ffmpeg.org/documentation.html
- **Node.js:** https://nodejs.org/docs/

---

## Quick Start Checklist

- [ ] Install yt-dlp via pip
- [ ] Install FFmpeg (Windows/macOS/Linux)
- [ ] Verify: `yt-dlp --version` && `ffmpeg -version`
- [ ] Run: `npm install`
- [ ] Run: `npm run dev`
- [ ] Check startup logs for ✓ marks
- [ ] Test `/api/health` endpoint
- [ ] Test with sample YouTube URL
- [ ] Verify downloaded file plays

---

**Status:** ✅ Ready to download! Once dependencies are installed, all systems operational.
