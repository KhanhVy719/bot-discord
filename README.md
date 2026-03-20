# 🎵 Discord Music Bot

Bot nhạc Discord sử dụng **Lavalink** + **Shoukaku** + **discord.js v14** + **yt-dlp**.  
Hỗ trợ phát nhạc từ **YouTube** (qua yt-dlp) và **SoundCloud** (qua Lavalink).

---

## 📋 Yêu cầu

- [Node.js](https://nodejs.org/) >= 18
- [Docker](https://docker.com/) (cho Lavalink) hoặc [Java 17+](https://adoptium.net/)
- [yt-dlp](https://github.com/yt-dlp/yt-dlp) (cho YouTube)
- [Discord Bot Token](https://discord.com/developers/applications)

---

## 🚀 Setup Local

### 1. Cài dependencies

```bash
cd discord-music-bot
npm install
pip install yt-dlp
```

### 2. Tạo file `.env`

```bash
cp .env.example .env
```

Chỉnh sửa `.env`:

```env
DISCORD_TOKEN=your_bot_token_here
PREFIX=!
LAVALINK_HOST=localhost
LAVALINK_PORT=2333
LAVALINK_PASSWORD=youshallnotpass
```

### 3. Bật Message Content Intent

1. Vào [Discord Developer Portal](https://discord.com/developers/applications)
2. Chọn bot → **Bot** → **Privileged Gateway Intents**
3. Bật **Message Content Intent** ✅

### 4. Invite bot vào server

```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=3147776&scope=bot
```

### 5. Chạy Lavalink

> Image: [`ghcr.io/lavalink-devs/lavalink:4`](https://github.com/lavalink-devs/Lavalink/pkgs/container/lavalink)

```bash
docker compose up lavalink -d
```

### 6. Chạy Bot

```bash
npm start
```

---

## ☁️ Deploy lên Railway

### Bước 1: Tạo Lavalink Service

1. Vào [railway.app](https://railway.app) → **New Project**
2. **+ New** → **Docker Image** → `ghcr.io/lavalink-devs/lavalink:4`
3. Variables:
   - `SERVER_PORT` = `2333`
   - `LAVALINK_SERVER_PASSWORD` = `youshallnotpass`
   - `_JAVA_OPTIONS` = `-Xmx256m`

### Bước 2: Deploy Bot

```bash
npm i -g @railway/cli
railway login
railway init
railway up -d
```

### Bước 3: Set Variables cho Bot

```bash
railway variables set \
  DISCORD_TOKEN=your_token \
  PREFIX=! \
  LAVALINK_HOST=lavalink.railway.internal \
  LAVALINK_PORT=2333 \
  LAVALINK_PASSWORD=youshallnotpass
```

> ⚠️ `LAVALINK_HOST` phải dùng **Private Network** hostname.

---

## 🎮 Commands

| Lệnh | Alias | Mô tả |
|-------|-------|--------|
| `!play <query>` | `!p` | Phát nhạc (SoundCloud mặc định) |
| `!play yt:<query>` | | Tìm trên YouTube (qua yt-dlp) |
| `!play sc:<query>` | | Tìm trên SoundCloud |
| `!play <URL>` | | Phát từ URL (YouTube URL tự dùng yt-dlp) |
| `!pause` | | Tạm dừng |
| `!resume` | `!unpause` | Tiếp tục phát |
| `!skip` | `!s`, `!next` | Bỏ qua bài hiện tại |
| `!stop` | `!clear`, `!dc` | Dừng + xóa queue + rời kênh |
| `!queue` | `!q`, `!list` | Xem danh sách phát (phân trang) |
| `!nowplaying` | `!np`, `!now` | Bài đang phát + progress bar |
| `!volume <0-100>` | `!vol`, `!v` | Chỉnh âm lượng |
| `!shuffle` | `!mix` | Xáo trộn queue |
| `!loop <off\|track\|queue>` | `!repeat`, `!lp` | Chế độ lặp |
| `!treo` | `!stay`, `!247`, `!join` | Treo bot 24/7 trong voice channel |
| `!leave` | `!disconnect`, `!bye` | Bot rời kênh |

---

## 📁 Cấu trúc

```
├── index.js                # Entry point
├── src/
│   ├── client.js            # Discord + Shoukaku client
│   ├── player/manager.js    # Queue, loop, shuffle, volume, stayConnected
│   ├── commands/            # 12 commands
│   ├── events/              # ready, messageCreate
│   └── utils/
│       ├── embeds.js        # Rich embed builders
│       └── ytdlp.js         # yt-dlp YouTube helper
├── lavalink/
│   └── application.yml      # Lavalink config
├── docker-compose.yml       # Lavalink + Bot
├── Dockerfile               # Node.js + yt-dlp
└── railway.toml             # Railway config
```
