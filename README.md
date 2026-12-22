# Zuno

Open links without pop-ups and ad pages. Static front end (`index.html`) + Vercel serverless functions (`api/`).

## Deploy on Vercel
1. Push this repo to GitHub, then Vercel → Add New → Project → import it. Framework: Other. No build command.
2. Storage → add **Upstash Redis** (free) and connect it to the project. It adds the env vars automatically (`KV_REST_API_URL` / `KV_REST_API_TOKEN`, or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`). Needed for short links and shared rate limiting.
3. Settings → Environment Variables → add `SAFE_BROWSING_KEY` (free Google Safe Browsing API key) to enable reputation checks.
4. Redeploy.

## What is real
- Redirect tracing follows HTTP(S) server redirects (up to 10 hops); it cannot reliably skip JavaScript timers, browser challenges, login gates, or required access steps.
- Redirect Checker, URL Unshortener, Smart Redirect: server-side tracing, max 10 hops, 5 s per hop, SSRF protected.
- Link Shortener: custom endings, reserved/taken checks, flagged-destination blocking, rate limited.
- Link Safety Checker: local heuristics plus Google Safe Browsing. Never says "safe".
- Image Downloader: detects and previews direct image URLs, 15 MB cap.
- Link Cleaner: runs in the browser.
- Instagram/YouTube/Facebook/TikTok/X: currently show "integration required". No media provider is included; connect a provider that is authorised for the relevant platform and content before enabling downloads.
- Shared server helpers live in `lib/server/`, outside `api/`, so they are not exposed as separate Vercel function routes.
