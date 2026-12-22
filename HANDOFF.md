# Zuno – Developer Handoff

Working name: **Zuno** (subject to trademark and domain clearance). Tagline: *Everything Online. Made Simple.*

## 1. Product summary
Zuno is a free, no-sign-up website of link and media tools. **Main USP: open links without pop-ups and ad pages.** Zuno traces a link's path, flags ad pages, pop-ups and tracker hops that are not the destination, and gives the user the direct link when it can be verified. Secondary tools: media downloader pages, link shortener with custom endings, link cleaner, safety checker.

### Hard boundaries (must be in code, copy and legal pages)
- Never bypass paywalls, logins, authentication, DRM, copyright protection, or content a site requires the user to unlock.
- If a step is required to reach protected content, tell the user instead of skipping it.
- Never access private social media content. Downloads only through permitted platform functionality and authorised integrations.
- Never label a URL "safe". Use wording such as "No obvious warning signs found" and explain that this is not a guarantee.
- No fake functionality: unconnected integrations show an honest demo or "integration required" message.

## 2. Site map (12 tools + pages)
Home `/` · Media Downloader `/media-downloader` · Link Tools `/link-tools` · About `/about` · Contact `/contact` · Privacy `/privacy` · Terms `/terms` · 404 · `sitemap.xml` · `robots.txt`
Tool pages: `/instagram-downloader`, `/youtube-downloader`, `/facebook-downloader`, `/tiktok-downloader`, `/x-downloader`, `/image-downloader`, `/link-cleaner`, `/redirect-checker`, `/url-unshortener`, `/link-safety-checker`, `/smart-redirect`, `/link-shortener`

## 3. Design system
- **Fonts:** Manrope (400/500/700/800), fallback Inter, system-ui. Headline clamp(34px, 6vw, 58px), weight 800, tight tracking.
- **Light:** bg #F7F8F5, card #FFFFFF, text #17231A, secondary #737B75, border #E2E7E0. **Dark:** bg #101510, card #182018, text #EAF1EB, secondary #9AA59C, border #27322A. Follow system preference, manual toggle, persist choice.
- **Accent by category:** Media/default emerald #16A34A · Link tools violet #7C3AED · Security amber #D97706. Tool pages switch their accent to the category colour. Error and warning use tokens that stay readable in dark mode.
- **Shape and depth:** radius 10–14px (cards 14, hero 28), 1px borders, soft glow shadow on hover using the category colour.
- **Motion (answers actions, not decoration):** cards fade in staggered, cursor-following spotlight on cards, icon tilt on hover, animated progress bar while loading, results animate in, redirect hops stagger. Hero has slow drifting gradient glows and a shimmering headline. Respect `prefers-reduced-motion` (disable all).
- **Components:** Navbar (hamburger on mobile), Footer, ToolCard, CategoryChips, SearchBar (press "/" to focus), UrlInput (+Paste button), Buttons (primary/secondary), LoadingBar, ResultPanel (ok/warn/error), Toast, Breadcrumb, FAQ accordion, StepFlow (numbered pills joined by arrows), Review card, SmartLinkFinder, BeforeAfter path demo.
- **Accessibility:** visible focus ring, aria-live for results and suggestions, labelled inputs, contrast AA in both themes, safe-area padding on mobile.

## 4. Homepage spec
1. Hero: headline "Open links without the pop-ups and ad pages." + supporting text, tool search, **Smart Link Finder** (paste any link, suggests tools: platform match, short-link domain → unshortener, tracking tags → cleaner, always safety + redirect checker; clicking opens the tool with the link prefilled and runs it), CTAs "Explore All Tools" and "Discover How It Works", count-up stats.
2. USP section with interactive before/after path demo (5 steps → 2 steps, labelled illustrative) and two boxes: "What Zuno removes" / "What Zuno never touches".
3. All tools: category chips (All/Media/Links/Security) + live search + card grid, empty state.
4. How Zuno works (3 steps) · Why choose Zuno (4 boxes) · FAQ · Footer.
There is **no** "more utilities / coming soon" section.

## 5. Tool page template
Breadcrumb → H1 → short description → URL box (input, Paste, primary button; Link Shortener also has a "custom ending" input) → result area → "How it works" step flow → About paragraph (SEO text) → Related tools → FAQ.
**States:** empty ("Nothing here yet"), loading (progress bar + status text), error (plain explanation of what went wrong and how to fix), success.
**Validation:** accepts URLs with or without scheme, http/https only, host must contain a dot or be an IPv4. Media pages must match the platform domain (instagram.com, youtube.com/youtu.be, facebook.com/fb.watch, tiktok.com, x.com/twitter.com); Image Downloader accepts any URL.
**Link features panel (media pages, shown before download options):** platform, content type (best guess from URL), HTTPS yes/no, link length, tracking tags found.
**Link Shortener:** custom ending 3–30 chars `[a-z0-9-]`, reserved words (admin, login, api, about, contact, privacy, terms…) and taken endings rejected, shows original vs short length and % saved, suggests cleaning tracking tags first.

## 6. Tools
### 📸 Instagram Downloader  `/instagram-downloader`
- Category: media · Input placeholder: "Paste your Instagram URL here..." · Button: "Get Download Options"
- Purpose: Access available Instagram media through one simple interface.
- Flow: 1) Paste a public Instagram link → 2) Zuno checks it is an Instagram URL → 3) Available media and formats are listed → 4) Pick a format and download permitted media

### ▶️ YouTube Downloader  `/youtube-downloader`
- Category: media · Input placeholder: "Paste your YouTube URL here..." · Button: "Get Download Options"
- Purpose: Find the formats available for supported YouTube media.
- Flow: 1) Paste a YouTube link → 2) The link is validated → 3) Supported video and audio formats appear → 4) Choose a quality and download where permitted

### 👍 Facebook Downloader  `/facebook-downloader`
- Category: media · Input placeholder: "Paste your Facebook URL here..." · Button: "Get Download Options"
- Purpose: See download options for supported public Facebook videos.
- Flow: 1) Paste a public Facebook video link → 2) The link is validated → 3) Preview and formats are shown → 4) Download permitted content

### 🎵 TikTok Downloader  `/tiktok-downloader`
- Category: media · Input placeholder: "Paste your TikTok URL here..." · Button: "Get Download Options"
- Purpose: Check the quality options for supported TikTok videos.
- Flow: 1) Paste a public TikTok link → 2) The link is validated → 3) Available qualities are shown → 4) Download where permitted

### ✖️ X Downloader  `/x-downloader`
- Category: media · Input placeholder: "Paste your X post URL here..." · Button: "Get Download Options"
- Purpose: Preview and download supported public video posts from X.
- Flow: 1) Paste a public X post link → 2) The link is validated → 3) Video preview and formats appear → 4) Download where permitted

### 🖼️ Image Downloader  `/image-downloader`
- Category: media · Input placeholder: "Paste an image URL here..." · Button: "Find Image"
- Purpose: Detect an image from a URL and see the formats on offer.
- Flow: 1) Paste an image URL → 2) The image is detected and previewed → 3) Available formats are listed → 4) Save permitted images

### 🧹 Link Cleaner  `/link-cleaner`
- Category: links · Input placeholder: "Paste a long URL here..." · Button: "Clean Link"
- Purpose: Strip tracking parameters and keep the link that matters.
- Flow: 1) Paste a long URL → 2) Tracking tags like utm, fbclid and gclid are found → 3) They are removed and destination parameters kept → 4) Copy or open the clean link

### 🔀 Redirect Checker  `/redirect-checker`
- Category: links · Input placeholder: "Paste a URL to inspect..." · Button: "Check Redirects"
- Purpose: Follow a link’s redirect chain before you open it.
- Flow: 1) Paste a URL → 2) Each redirect hop is followed → 3) Ad, pop-up and tracker pages are flagged → 4) You see every hop and the direct destination → 5) Choose whether to continue

### 🔓 URL Unshortener  `/url-unshortener`
- Category: links · Input placeholder: "Paste a short URL here..." · Button: "Reveal Destination"
- Purpose: Find the real destination behind a shortened link.
- Flow: 1) Paste a short link → 2) The short link is resolved safely → 3) The destination domain is shown → 4) Copy it, or open it after you confirm

### 🛡️ Link Safety Checker  `/link-safety-checker`
- Category: security · Input placeholder: "Paste a URL to check..." · Button: "Check Link"
- Purpose: Inspect a URL for common warning signs before you open it.
- Flow: 1) Paste a URL → 2) Format, HTTPS and domain are inspected → 3) Warnings are explained in plain words → 4) You decide whether to open it

### 🧭 Smart Redirect Assistant  `/smart-redirect`
- Category: links · Input placeholder: "Paste a URL to analyse..." · Button: "Analyse Path"
- Purpose: Understand complicated redirect paths and spot risky steps.
- Flow: 1) Paste a URL → 2) Redirect behaviour is traced → 3) Known ad and tracker steps are marked as skipped → 4) A verified direct route is offered where possible

### ✂️ Link Shortener  `/link-shortener`
- Category: links · Input placeholder: "Paste a long URL here..." · Button: "Shorten Link"
- Purpose: Turn a long link, like a LinkedIn profile URL, into a short one with a custom ending you choose.
- Flow: 1) Paste a long link, such as a LinkedIn URL → 2) Choose a custom ending, or let Zuno pick one → 3) Zuno checks the ending is allowed and free → 4) Copy your short link

## 7. What works today vs. what needs a backend
**Real in the browser now:** link cleaning (strips utm_*, fbclid, gclid, igshid, msclkid, mc_*, yclid, dclid, gbraid, wbraid, si), safety heuristics (HTTPS, raw IP, punycode, subdomain depth, embedded credentials, risky TLDs), link features panel, validation, search/filter, theme, copy/paste, smart link finder.
**Demo only (must be built):** downloads, redirect tracing / ad-page detection, URL unshortening, short-link creation, reputation checks.

## 8. Backend requirements
- **Stack:** Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Lucide; Route Handlers or Node API; Supabase (Postgres) for short links; Vercel hosting.
- **Endpoints:** `POST /api/redirects` (follow chain, max ~10 hops, 5s per hop, return hops with classification: destination / ad / tracker / unknown, plus final URL), `POST /api/unshorten`, `POST /api/shorten` (alias validation, uniqueness, rate limit), `GET /[alias]` redirect handler with click-safe interstitial for flagged destinations, `POST /api/safety` (Google Safe Browsing or similar; never return "safe"), `POST /api/media` (authorised provider integrations only).
- **Ad/tracker classification:** maintained blocklist (e.g. EasyList-style domain lists) + pattern rules; classify only intermediate hops, never remove steps needed for access.
- **Security:** HTTPS only; validate every URL; **SSRF protection** (block private, loopback, link-local and cloud-metadata IPs; resolve DNS and pin the IP to prevent DNS rebinding; re-validate every redirect hop; cap hops, size and time; no cookies forwarded); rate limiting per IP; no credentials exposed to the client; abuse controls for the shortener (block flagged destinations, report link, expiry/deletion).
- **Short links table:** id, alias (unique, lowercase), destination, created_at, click_count, flagged, expires_at.
- **Privacy:** state what URL data is stored and for how long; no accounts required.

## 9. SEO requirements
Real routes with server rendering (no hash routing). Per page: unique title and meta description, canonical, Open Graph, one H1, FAQPage and BreadcrumbList JSON-LD on tool pages, sitemap.xml, robots.txt, descriptive internal links, keyword-rich About text per tool. Placeholders to replace before launch: domain `zuno.example`, email `hello@zuno.example`, Privacy and Terms text, About page **sample reviews** (replace with real, permissioned reviews; keep the "sample" label until then).

## 10. Folder structure
```
zuno/
  app/ (page.tsx, layout.tsx, globals.css, [tool pages], about, contact, privacy, terms, api/)
  components/ (Navbar, Footer, ToolCard, ToolSearch, CategoryFilter, UrlInput, ResultPanel, StepFlow, FAQ, Toast)
  lib/ (tools.ts data, validators.ts, linkClean.ts, safety.ts, ssrf.ts)
  public/
```
Reference prototype: the attached static site (`zuno-website.zip`), whose `app.js` contains the validation, cleaning, safety and feature logic to port.

## 11. Acceptance checklist
- [ ] Every button, card, nav item and link works; no dead controls
- [ ] Light/dark, mobile/tablet/desktop verified
- [ ] All four states on every tool page
- [ ] Demo/integration-required messages wherever a backend is missing
- [ ] SSRF, rate limiting and boundary rules in section 1 implemented
- [ ] SEO items in section 9 done; Lighthouse performance and accessibility above 90
