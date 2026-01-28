# Features to Include — Implementation Plan

This document outlines new features to add to the Goethe Art App, organized by priority and complexity.

---

## 1. Refresh Buttons (Per-Tab)

**Priority:** High | **Complexity:** Low | **Effort:** ~1 hour

### Goal
Allow users to request new content without switching tabs or reloading the page.

### Files to Modify
- [index.html](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/templates/daily_inspiration/index.html) — Add refresh button UI
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js) — Add refresh handler
- [styles.css](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/css/styles.css) — Style the button

### Tasks
- [ ] Add a refresh icon button inside `.content-display`
- [ ] Clear `contentCache[activeTab]` on click
- [ ] Call `loadContent(activeTab)` to fetch new content
- [ ] Add subtle spin animation during refresh

---

## 2. Art Genre/Department Filtering

**Priority:** Medium | **Complexity:** Medium | **Effort:** ~3 hours

### Goal
Let users filter artwork by Met Museum department (e.g., Impressionism, Asian Art).

### Files to Modify
- [views.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/views.py) — Add backend endpoint (optional)
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js) — Add department selector logic
- [index.html](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/templates/daily_inspiration/index.html) — Add dropdown UI
- [styles.css](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/css/styles.css) — Style dropdown

### Tasks
- [ ] Research Met API department IDs (https://collectionapi.metmuseum.org/public/collection/v1/departments)
- [ ] Add a themed dropdown selector in the SEE tab
- [ ] Modify `renderArt()` to accept a `departmentId` parameter
- [ ] Store selected department in `localStorage` for persistence

---

## 3. Poetry Filtering (Author/Theme)

**Priority:** Medium | **Complexity:** Medium | **Effort:** ~2 hours

### Goal
Allow users to search poems by author or browse by category.

### Files to Modify
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js) — Add author/title search
- [index.html](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/templates/daily_inspiration/index.html) — Add search input
- [styles.css](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/css/styles.css) — Style search input

### Tasks
- [ ] Research PoetryDB endpoints (`/author/{author}`, `/title/{title}`)
- [ ] Add a subtle search/filter input in the READ tab
- [ ] Implement author autocomplete (fetch `/authors` list)
- [ ] Fallback to random if search returns no results

---

## 4. Social Sharing

**Priority:** Medium | **Complexity:** Low | **Effort:** ~2 hours

### Goal
Add share buttons for Twitter, Facebook, and clipboard copy.

### Files to Modify
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js) — Generate share URLs
- [index.html](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/templates/daily_inspiration/index.html) — Add share button container
- [styles.css](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/css/styles.css) — Style share buttons

### Tasks
- [ ] Create a `generateShareData()` function for each content type
- [ ] Add Twitter intent URL: `https://twitter.com/intent/tweet?text=...`
- [ ] Add Facebook share URL: `https://www.facebook.com/sharer/sharer.php?u=...`
- [ ] Implement "Copy to Clipboard" with visual feedback
- [ ] Position share buttons elegantly below content

---

## 5. History/Archive of Viewed Items

**Priority:** Low | **Complexity:** Medium | **Effort:** ~4 hours

### Goal
Log previously viewed art, poems, music, and quotes for later revisiting.

### Files to Modify
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js) — Track history in `localStorage`
- [index.html](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/templates/daily_inspiration/index.html) — Add history panel/modal
- [styles.css](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/css/styles.css) — Style history UI

### Tasks
- [ ] Create `historyStore` object in localStorage with arrays per tab
- [ ] On each successful content load, push metadata to history
- [ ] Limit history to last 50 items per category
- [ ] Add a "History" button or drawer in the header
- [ ] Allow clicking history items to re-display content

---

## 6. User Accounts & Favorites

**Priority:** Low | **Complexity:** High | **Effort:** ~8+ hours

### Goal
Enable user registration/login to save favorites across devices.

### Files to Modify/Create
- [models.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/models.py) — User favorites model
- [views.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/views.py) — Auth and favorites endpoints
- [urls.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/urls.py) — New routes
- [NEW] `templates/daily_inspiration/login.html`
- [NEW] `templates/daily_inspiration/register.html`
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js) — Handle auth state

### Tasks
- [ ] Create `Favorite` model (user, content_type, content_id, metadata)
- [ ] Set up Django authentication views (login, logout, register)
- [ ] Add "heart" icon to save favorites
- [ ] Create favorites page/modal to view saved items
- [ ] Sync favorites to backend on save

---

## 7. PWA (Progressive Web App) Support

**Priority:** Low | **Complexity:** Medium | **Effort:** ~4 hours

### Goal
Enable "Add to Home Screen" and basic offline shell.

### Files to Create/Modify
- [NEW] `static/manifest.json`
- [NEW] `static/service-worker.js`
- [index.html](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/templates/daily_inspiration/index.html) — Link manifest, register SW
- [NEW] `static/icons/` — App icons (192x192, 512x512)

### Tasks
- [ ] Create `manifest.json` with app name, icons, theme colors
- [ ] Create service worker to cache static assets
- [ ] Register service worker in `index.html`
- [ ] Generate app icons matching the Horus/Thoth theme
- [ ] Test "Add to Home Screen" on mobile

---

## 8. Daily Email/Push Notification

**Priority:** Very Low | **Complexity:** High | **Effort:** ~10+ hours

### Goal
Send users a daily "ritual" email with curated content.

> [!WARNING]
> Requires email service integration (SendGrid, Mailgun) and backend scheduling (Celery).

### Files to Create/Modify
- [NEW] `tasks.py` — Celery task for sending emails
- [NEW] `templates/emails/daily_ritual.html` — Email template
- [models.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/models.py) — Subscription model
- [settings.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/goethe_project/settings.py) — Email and Celery config

### Tasks
- [ ] Set up Celery with Redis/RabbitMQ
- [ ] Create `Subscription` model (email, preferences, active)
- [ ] Build daily email template with art, poem, music, quote
- [ ] Schedule Celery beat task for daily execution
- [ ] Add subscription form in the UI
---

## 9. Multilingual Support (EN, FR, ES)

**Priority:** Medium | **Complexity:** Medium | **Effort:** ~5 hours

### Goal
Make the app available in English, French, and Spanish.

### Files to Modify/Create
- [settings.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/goethe_project/settings.py) — Enable i18n
- [index.html](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/templates/daily_inspiration/index.html) — Add language selector
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js) — JS translation handling
- [NEW] `locale/` folder with `.po` files
- [NEW] `static/js/translations.js`

### Tasks
- [ ] Enable Django i18n middleware and configure `LANGUAGES`
- [ ] Add language picker (🇬🇧 🇫🇷 🇪🇸) in header
- [ ] Create translation files for UI strings
- [ ] Store language in `localStorage`
- [ ] Research Spanish/French poetry APIs

---

## 10. Daily Horoscope Section

**Priority:** Medium | **Complexity:** Low | **Effort:** ~3 hours

### Goal
Add a "STARS" tab showing daily horoscope, fitting the mystical Horus/Thoth theme.

### Files to Modify
- [index.html](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/templates/daily_inspiration/index.html) — Add STARS tab
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js) — Add `renderHoroscope()`
- [views.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/views.py) — Add `/get-horoscope/`
- [urls.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/urls.py) — Add route

### Tasks
- [ ] Research free horoscope APIs (Aztro, Horoscope-API)
- [ ] Add zodiac sign selector (save to `localStorage`)
- [ ] Create backend proxy endpoint
- [ ] Display horoscope with zodiac symbol
- [ ] Add star/constellation styling

---

## 11. Personalization by Horoscope & Preferences

**Priority:** Low | **Complexity:** High | **Effort:** ~6 hours

### Goal
Personalize content based on zodiac sign or user-selected "direction" (mood/energy).

### Concept
- Zodiac → preferred art styles, music moods
- Manual direction: Calm ☁️ | Energetic ⚡ | Romantic 💕 | Melancholic 🌧️

### Files to Modify
- [app.js](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/static/js/app.js) — Preference-based filtering
- [views.py](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/views.py) — Accept mood/sign params
- [index.html](file:///c:/Users/Usuario/Documents/Developer/Projects/Codeacademy/Goethe_Art_App/daily_inspiration/templates/daily_inspiration/index.html) — Preference UI

### Tasks
- [ ] Create zodiac-to-preference mapping
- [ ] Add "Direction" selector in UI
- [ ] Filter art/music by preference keywords
- [ ] Store preferences in `localStorage`
- [ ] Add onboarding for first-time users

---

## Summary: Suggested Order of Implementation

| Order | Feature | Why First? |
|-------|---------|-----------|
| 1 | Refresh Buttons | Quick win, improves UX immediately |
| 2 | Art Filtering | Enhances core SEE functionality |
| 3 | Poetry Filtering | Enhances core READ functionality |
| 4 | Social Sharing | Low effort, increases engagement |
| 5 | History/Archive | Improves retention, no backend needed |
| 6 | **Horoscope** | Fits theme, medium effort |
| 7 | Multilingual | Expands audience |
| 8 | PWA Support | Makes app feel native |
| 9 | **Personalization** | Builds on horoscope |
| 10 | User Accounts | Major feature, auth setup |
| 11 | Daily Email | Complex, external deps |
