# ILMHUBSAQLA — Smart Video Downloader 🚀

An ultra-fast, modern, responsive video metadata explorer and authorized downloader built for web, mobile, and desktop.

![ILMHUBSAQLA Logo](/public/logo.svg)

## Features

- ⚡ **High-Speed Metadata & Stream Resolution**: Retrieve video title, author, duration, custom 16:9 thumbnails, and available format resolutions (144p, 240p, 360p, 480p, 720p HD, 1080p Full HD, 4K UHD, MP3 audio, and M4A).
- 🌐 **4-Language Centralized i18n**: Full native support for **Uzbek Latin (UZ)**, **Russian (РУ)**, **English (EN)**, and **Uzbek Cyrillic (КРИЛЛ)** with instant switching and local persistence.
- 🌙 **Sophisticated Dual Theme System**: Deep Navy dark theme (`#061A33` / `#1565FF` / `#FFC400`) and clean slate light mode with seamless transitions.
- 📋 **Live Clipboard Integration**: 1-click clipboard paste with error fallback handling.
- 📱 **Mobile & Touch-Optimized**: 44px+ touch targets, mobile bottom navigation bar, safe area inset support (`env(safe-area-inset-bottom)`), and Web Share API integration.
- 🛡️ **Security & SSRF Protection**: In-memory rate limiting, loopback and private IP filtering, sanitized filename generation, and strict remote URL validation.
- 🕘 **Local History & Downloads Manager**: Searchable history, download status tracking, single item removal, and modal confirmation resets.
- ⚖️ **Responsible Use Notice**: Designed strictly for authorized and permitted public video content.

---

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS + Lucide Icons + Motion
- **Backend / API**: Express 4 + Vite Middleware Mode + Node.js
- **Typography**: Plus Jakarta Sans & JetBrains Mono (Full Cyrillic & Latin support)
- **Deployment**: Compatible with Cloud Run containers, Vercel, and Node.js servers

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start full-stack development server
npm run dev

# 3. Open browser at http://localhost:3000
```

---

## Production Build & Run

```bash
# Build frontend and compile backend
npm run build

# Start production server
npm run start
```

---

## API Endpoints

- `GET /api/health` — Service health check
- `POST /api/info` — Video metadata & available format extraction
- `POST /api/download` — Create download job and stream link
- `GET /api/download/:jobId/status` — Real-time progress status polling
- `GET /api/download/:jobId/file` — Direct attachment stream delivery
- `GET /api/stream` — Direct media stream proxy
- `POST /api/ai-analyze` — AI summary and insights

---

## License

MIT © ILMHUBSAQLA
