# Known Limitations — What Will Still Be Lacking

This document outlines inherent limitations that will persist even after implementing all features and improvements. These are documented for transparency and future roadmap planning.

---

## 1. No AI-Powered Personalization

### Description
Content remains **randomly selected** rather than tailored to user preferences. The app cannot learn what art styles, poets, or music genres a user prefers.

### Why It's Hard to Solve
- Requires ML infrastructure (recommendation engine)
- Needs significant user interaction data
- Cold start problem for new users

### Partial Mitigations
- [ ] Use filters as a proxy for preferences (implemented in `to_include.md`)
- [ ] Track history to suggest "more like this" (simple keyword matching)
- [ ] Allow users to rate content (thumbs up/down) for future use

---

## 2. Limited Musical Rights & Streaming

### Description
YouTube embeds can be blocked, and full Spotify/Apple Music integration requires **paid developer access** and complex licensing.

### Why It's Hard to Solve
- Music licensing is legally complex
- Spotify requires OAuth and premium features
- Copyright restrictions vary by region

### Partial Mitigations
- [ ] Provide YouTube link fallback (already implemented)
- [ ] Add SoundCloud embeds (many artists allow embedding)
- [ ] Consider Jamendo or Free Music Archive for royalty-free music

---

## 3. No Original/User-Generated Content

### Description
The app is a **curator/aggregator** of external content. Users cannot submit their own poetry, art, or quotes.

### Why It's Hard to Solve
- Content moderation is resource-intensive
- Legal liability for user submissions
- Changes the app's core identity

### Partial Mitigations
- [ ] Allow users to "journal" personal reflections alongside curated content
- [ ] Partner with artists/poets for exclusive content (future)

---

## 4. No Real-Time/Social Features

### Description
There are no forums, comments, or community discussions around shared content. Users experience the app in isolation.

### Why It's Hard to Solve
- Requires moderation infrastructure
- Increases backend complexity significantly
- Changes product scope from utility to social platform

### Partial Mitigations
- [ ] Add social sharing (implemented in `to_include.md`)
- [ ] Consider third-party comment widget (Disqus) in the future
- [ ] Create a Discord/community link for off-app discussion

---

## 5. Limited Offline Experience

### Description
Streamed media (YouTube, art images) cannot work offline, even with PWA service worker caching.

### Why It's Hard to Solve
- Media files are large and external
- Caching all content is impractical
- Copyright prevents downloading/storing media

### Partial Mitigations
- [ ] Cache static assets and app shell (PWA)
- [ ] Cache last viewed content for offline display
- [ ] Store text content (quotes, poems) locally

---

## 6. No Full Accessibility Audit

### Description
Without a proper **WCAG compliance audit** by accessibility experts, the app may still fail users with disabilities.

### Why It's Hard to Solve
- Professional audits are expensive
- Accessibility is an ongoing process, not a one-time fix
- Testing with actual assistive technology is time-consuming

### Partial Mitigations
- [ ] Implement basic accessibility improvements (in `improvements.md`)
- [ ] Use automated tools (Lighthouse, axe-core) for initial checks
- [ ] Invite feedback from accessibility community

---

## 7. No Internationalization (i18n)

### Description
The app is **English-only**. PoetryDB primarily serves English poems. UI text is hardcoded.

### Why It's Hard to Solve
- Poetry APIs for other languages are rare
- Translation of UI requires proper i18n framework
- Cultural context differs (quotes may not translate well)

### Partial Mitigations
- [ ] Use Django's i18n framework for UI strings
- [ ] Research multilingual poetry sources (future)
- [ ] Allow user to set language preference for UI

---

## 8. Third-Party API Dependency Risk

### Description
The app heavily relies on external APIs (Met Museum, PoetryDB, ZenQuotes, YouTube). If any API goes down, rate-limits, or shuts down, functionality breaks.

### Why It's Hard to Solve
- No control over external services
- Building own content database is massive effort
- API terms of service may change

### Partial Mitigations
- [ ] Implement robust error handling and fallbacks
- [ ] Cache successful responses server-side
- [ ] Monitor API health with alerts (future)
- [ ] Consider creating a small curated local database as emergency fallback

---

## Summary Table

| Limitation | Category | Solvable? | Effort to Partially Mitigate |
|------------|----------|-----------|------------------------------|
| No AI Personalization | Feature Gap | No (for now) | Medium |
| Limited Music Rights | Legal/External | Partially | High |
| No User Content | Scope | By design | Low |
| No Social Features | Scope | By design | Medium |
| Limited Offline | Technical | Partially | Low |
| No A11y Audit | Process | Partially | Medium |
| No i18n | Feature Gap | Partially | Medium |
| API Dependency | External | Partially | Medium |

---

> [!NOTE]
> These limitations are **acceptable trade-offs** for a personal/portfolio project. They represent future opportunities rather than failures. The app successfully delivers on its core promise: a daily ritual of art, poetry, music, and wisdom in an elegant interface.
