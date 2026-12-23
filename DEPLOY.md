# Deploying DeutschDeck

DeutschDeck runs statically on GitHub Pages with prebuilt neural German audio, and can connect to a hosted Gemini API backend so AI grading, mentoring, speaking evaluation, and custom drills work for every visitor without pasting an API key in Settings.

## Live Site

- **GitHub Pages:** https://turantoprakbilge.github.io/DeutschDeck/

---

## Option A: Cloudflare Worker AI Proxy (Recommended, Free Tier)

A zero-dependency Worker lives in `ai-proxy/` and proxies `POST /api/gemini/structured` to the Gemini API while keeping `GEMINI_API_KEY` secret and enforcing origin checks, body size limits (`64 KB`), model allowlisting, and per-IP rate limiting (`30 req/min`).

```powershell
cd ai-proxy
npx.cmd wrangler secret put GEMINI_API_KEY
npx.cmd wrangler deploy
```

Copy the deployed Worker URL (for example, `https://deutschdeck-ai.<your-subdomain>.workers.dev`).

Verify health:

```powershell
curl.exe https://deutschdeck-ai.<your-subdomain>.workers.dev/api/health
```

> Allowed origins are configured in `ai-proxy/wrangler.toml` under `[vars].ALLOWED_ORIGINS`.

---

## Option B: Full Express Server on Render

The root `render.yaml` Blueprint deploys the full Node/Express backend using server-side `GEMINI_API_KEY` (`AI_PROVIDER=gemini`):

1. Push this repo to GitHub.
2. In Render, click **New → Blueprint** and select the `DeutschDeck` repository.
3. Enter your `GEMINI_API_KEY` when prompted (`sync: false`).
4. Deploy and copy your Render service URL (for example, `https://deutschdeck.onrender.com`).

Check health:

```powershell
curl.exe https://deutschdeck.onrender.com/api/health
```

---

## Connecting GitHub Pages to Your AI Backend

Bake your deployed backend URL into the static build via `VITE_AI_BACKEND_URL` so visitors get AI features automatically without configuring anything in Settings:

```powershell
$env:VITE_AI_BACKEND_URL = "https://deutschdeck-ai.<your-subdomain>.workers.dev"
$env:VITE_BASE_PATH = "/DeutschDeck/"
$env:VITE_STATIC_MODE = "true"
npm.cmd run build
```

(Or set `VITE_AI_BACKEND_URL` to your Render URL.)

---

## Rebuilding Static Audio & Redeploying `gh-pages`

`public/audio/` is gitignored from the source branch and generated on demand from the Edge Neural TTS pipeline:

```powershell
# 1. Synthesize and verify all bank clips into public/audio/<clip.id>.{mp3,json}
npm.cmd run build:static-audio

# 2. Build the static frontend (with VITE_AI_BACKEND_URL set if desired)
$env:VITE_AI_BACKEND_URL = "https://deutschdeck-ai.<your-subdomain>.workers.dev"
$env:VITE_BASE_PATH = "/DeutschDeck/"
$env:VITE_STATIC_MODE = "true"
npm.cmd run build

# 3. Publish dist/ to the gh-pages branch
npx.cmd gh-pages -d dist
```

Local development continues to work seamlessly with `npm.cmd run dev` (using local `agy` CLI automatically, or `GEMINI_API_KEY` if `agy` is unavailable).
