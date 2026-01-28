# Technical Improvements — Implementation Plan

This document outlines technical improvements, bug fixes, and code quality enhancements for the Goethe Art App.

---

## 1. Security Hardening

**Priority:** Critical | **Complexity:** Low | **Effort:** ~1 hour

### Issues
- `SECRET_KEY` is hardcoded in [settings.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/goethe_project/settings.py)
- `verify=False` in image proxy disables SSL verification
- `DEBUG=True` and empty `ALLOWED_HOSTS`

### Files to Modify
- [settings.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/goethe_project/settings.py)
- [NEW] `.env` file
- [requirements.txt](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/requirements.txt) — Add `python-decouple`
- [views.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/views.py) — Fix SSL verification

### Tasks
- [ ] Install `python-decouple` for environment variables
- [ ] Create `.env` file with `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`
- [ ] Update `settings.py` to read from environment
- [ ] Remove `verify=False` or make it configurable
- [ ] Add `.env` to `.gitignore`

---

## 2. Production Configuration

**Priority:** High | **Complexity:** Medium | **Effort:** ~2 hours

### Goal
Prepare the app for deployment (PythonAnywhere, Heroku, etc.)

### Files to Modify/Create
- [settings.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/goethe_project/settings.py)
- [requirements.txt](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/requirements.txt)
- [NEW] `staticfiles/` directory
- [NEW] `Procfile` (for Heroku)

### Tasks
- [ ] Add `whitenoise` for static file serving
- [ ] Configure `STATIC_ROOT` and run `collectstatic`
- [ ] Set up separate dev/prod settings files (optional)
- [ ] Add `gunicorn` to requirements
- [ ] Create `Procfile` if deploying to Heroku

---

## 3. Error Handling & Retry Logic

**Priority:** High | **Complexity:** Low | **Effort:** ~2 hours

### Issues
- `renderPoem()`, `renderMusic()`, `renderWisdom()` have minimal error handling
- No retry logic except in `renderArt()`

### Files to Modify
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js)
- [views.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/views.py)

### Tasks
- [ ] Create a generic `fetchWithRetry(url, retries)` helper in JS
- [ ] Apply retry logic to all render functions
- [ ] Add timeout handling for slow API responses
- [ ] Improve backend error messages with proper HTTP status codes
- [ ] Log errors server-side for debugging

---

## 4. Loading States & Skeleton UI

**Priority:** Medium | **Complexity:** Low | **Effort:** ~2 hours

### Goal
Replace text loaders with animated skeleton placeholders.

### Files to Modify
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js) — Add skeleton HTML
- [styles.css](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/css/styles.css) — Skeleton animations

### Tasks
- [ ] Create skeleton templates for each content type (art, poem, music, quote)
- [ ] Add CSS shimmer animation for loading placeholders
- [ ] Replace `<div class="loader">` with appropriate skeleton
- [ ] Ensure skeletons match final content dimensions to avoid layout shift

---

## 5. Music Reliability (30s Preview + External Link)

**Priority:** High | **Complexity:** Medium | **Effort:** ~4 hours

### Issues
- YouTube embeds fail to load completely or get blocked
- `youtube-search` package may have rate limits
- Full song embeds are unreliable

### Recommended Solution: 30-Second Previews
Instead of embedding full YouTube videos, use **Spotify or Deezer APIs** which provide 30-second MP3 preview URLs that can be played natively.

> [!TIP]
> Deezer API is free and requires no authentication for basic search/preview endpoints.

### Files to Modify
- [views.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/views.py) — Replace YouTube search with Deezer/Spotify
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js) — Add HTML5 audio player
- [styles.css](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/css/styles.css) — Style audio player
- [requirements.txt](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/requirements.txt) — Remove `youtube-search`

### Tasks
- [ ] Research Deezer API (`https://api.deezer.com/search?q=artist`) — returns `preview` URL
- [ ] Replace `get_music()` to query Deezer instead of YouTube
- [ ] Create custom HTML5 `<audio>` player in frontend
- [ ] Display album art, track title, artist name
- [ ] Add "Listen on Spotify/Deezer" external link button
- [ ] Keep YouTube as a fallback option if Deezer fails
- [ ] Cache successful results to reduce API calls

---

## 6. Caching Strategy

**Priority:** Medium | **Complexity:** Medium | **Effort:** ~3 hours

### Goal
Reduce API calls and improve performance with server-side caching.

### Files to Modify
- [views.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/views.py)
- [settings.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/goethe_project/settings.py)

### Tasks
- [ ] Configure Django's cache framework (file-based for dev, Redis for prod)
- [ ] Cache quote responses for 1 hour
- [ ] Cache music search results for 30 minutes
- [ ] Use `@cache_page` decorator on view functions
- [ ] Add cache invalidation strategy

---

## 7. Rate Limiting

**Priority:** Medium | **Complexity:** Low | **Effort:** ~1 hour

### Goal
Protect API endpoints from abuse.

### Files to Modify
- [requirements.txt](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/requirements.txt)
- [views.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/views.py)
- [settings.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/goethe_project/settings.py)

### Tasks
- [ ] Install `django-ratelimit`
- [ ] Apply rate limits to `/get-music/`, `/get-quote/`, `/proxy-image/`
- [ ] Return 429 Too Many Requests with helpful message
- [ ] Configure different limits for authenticated vs anonymous users (future)

---

## 8. Testing Suite

**Priority:** High | **Complexity:** Medium | **Effort:** ~4 hours

### Goal
Add unit and integration tests.

### Files to Modify/Create
- [tests.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/tests.py)
- [NEW] `tests/` directory with modular test files

### Tasks
- [ ] Write tests for `get_music()` view (mock YouTube search)
- [ ] Write tests for `get_quote()` view (mock ZenQuotes API)
- [ ] Write tests for `proxy_image()` view
- [ ] Add frontend tests with Playwright or Selenium (optional)
- [ ] Set up GitHub Actions for CI (optional)

---

## 9. SEO & Meta Tags

**Priority:** Low | **Complexity:** Low | **Effort:** ~1 hour

### Goal
Improve search engine discoverability.

### Files to Modify
- [index.html](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/templates/daily_inspiration/index.html)

### Tasks
- [ ] Add meta description
- [ ] Add Open Graph tags (og:title, og:description, og:image)
- [ ] Add Twitter Card meta tags
- [ ] Add canonical URL
- [ ] Add structured data (JSON-LD) for the main quote

---

## 10. Accessibility (a11y)

**Priority:** Medium | **Complexity:** Medium | **Effort:** ~3 hours

### Goal
Ensure the app is usable by people with disabilities.

### Files to Modify
- [index.html](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/templates/daily_inspiration/index.html)
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js)
- [styles.css](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/css/styles.css)

### Tasks
- [ ] Add ARIA labels to all interactive elements
- [ ] Ensure proper heading hierarchy (h1 → h2 → h3)
- [ ] Add keyboard navigation for tabs and modals
- [ ] Ensure sufficient color contrast in both themes
- [ ] Add focus visible styles
- [ ] Test with screen reader (NVDA/VoiceOver)

---

## 11. Layout & Above-the-Fold Optimization

**Priority:** High | **Complexity:** Medium | **Effort:** ~1-2 hours

### Issues
- Page requires scrolling to see the artwork
- Tab navigation (SEE/READ/HEAR/SPEAK) takes vertical space below the quote
- Goethe quote takes significant vertical space
- Art display area could have better background contrast

### Proposed Solution: Minimal Header with Integrated Tabs

1. **Remove the Goethe quote entirely** — Let the content speak for itself
2. **Move tabs to header** — Next to the theme toggle button
3. **Update deity subtitles:**
   - Horus: "THE BODY" (instead of "THE DAYLIGHT RITUAL")
   - Thoth: "THE MIND" (instead of "THE MIDNIGHT RITUAL")

#### New Layout:
```
┌─────────────────────────────────────────────────────────────┐
│ 𓂀 HORUS              [SEE][READ][HEAR][SPEAK]          🌙  │
│   THE BODY                                                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                    [ARTWORK/CONTENT]                        │
│                  (fills entire viewport)                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Files to Modify
- [index.html](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/templates/daily_inspiration/index.html)
  - Remove `.quote-section` entirely
  - Move `.tab-nav` into `<header>`
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js)
  - Change `ritualText` from "THE DAYLIGHT RITUAL" to "THE BODY"
  - Change `ritualText` from "THE MIDNIGHT RITUAL" to "THE MIND"
- [styles.css](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/css/styles.css)
  - Adjust header layout for tabs
  - Reduce `.content-display` padding
  - Remove `.quote-section` styles (optional cleanup)

### Tasks: Compact Layout
- [ ] Remove `.quote-section` from `index.html`
- [ ] Move `.tab-nav` from `<main>` into `<header>` (between brand and theme toggle)
- [ ] Update header CSS: `display: flex; justify-content: space-between; align-items: center;`
- [ ] Make `.tab-nav` smaller/compact (reduce padding)
- [ ] Reduce `.content-display` padding (from `4rem` to `2rem`)

### Tasks: Deity Subtitles
- [ ] In `app.js`, change Horus subtitle to "THE BODY"
- [ ] In `app.js`, change Thoth subtitle to "THE MIND"

### Tasks: Art Background Contrast
- [ ] Add subtle border/shadow around artwork image
- [ ] Ensure contrast works in both Horus (light) and Thoth (dark) themes

### Tasks: Viewport Fitting
- [ ] Set `max-height: calc(100vh - 100px)` on `.content-display`
- [ ] Limit artwork image height to fit viewport
- [ ] Test on different screen sizes (laptop, desktop, mobile)


---

## Summary: Suggested Order of Implementation

| Order | Improvement | Why First? |
|-------|-------------|-----------|
| 1 | Security Hardening | Critical for any deployment |
| 2 | Production Config | Required before going live |
| 3 | Error Handling | Improves reliability immediately |
| 4 | Testing Suite | Catch bugs before they ship |
| 5 | Loading States | Quick UX improvement |
| 6 | Caching | Reduces API load and latency |
| 7 | Rate Limiting | Protects from abuse |
| 8 | Accessibility | Ethical and legal requirement |
| 9 | SEO | Improves discoverability |
| 10 | Music Reliability | Complex, do after core is stable |
