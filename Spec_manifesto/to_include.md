# Features to Include — Implementation Plan (Revised)

This document outlines the remaining features for the Goethe Art App, re-prioritized to focus on content quality and global diversity over personalization.

---

## 1. Global Content Diversification & Quality Curation

**Priority:** High | **Complexity:** High | **Effort:** ~8 hours

### Goal

Transform the content library to be truly global and high-quality. Shift from generic random selections to a curated journey through time and space (African, American, Asian, European). Ensure "Quality is Non-Negotiable".

### Strategy

- **See (Art)**: Instead of random valid images, query specific Met Departments (e.g., "Arts of Africa, Oceania, and the Americas", "Asian Art", "European Paintings") with `isHighlight=true` to ensure masterpiece quality. Rotate through these regions.
- **Read (Poetry)**: Expand beyond current sources to include translated works from diverse cultures (Rumi, Haiku masters, African oral traditions - if available via API or static curation).
- **Hear (Music)**: Ensure music selection spans classical European to traditional instruments from other continents (Kora, Sitar, etc.), keeping the "contemplative" vibe.

### Tasks

- [ ] Map Met Museum Department IDs to regions (Africa, Asia, Europe, Americas).
- [ ] Implement a "Region Rotator" in `app.js` to ensure diversity on every refresh/visit.
- [ ] Filter strict validation for image quality (high-res availability).
- [ ] Curate a static list of high-quality fallback content to guarantee "Wow" factor if APIs fail.

---

## 2. Social Sharing

**Priority:** Medium | **Complexity:** Low | **Effort:** ~2 hours

### Goal

Add share buttons for Twitter, Facebook, and clipboard copy to allow users to share their daily inspiration.

### Tasks

- [ ] Create a `generateShareData()` function for each content type.
- [ ] Add Twitter intent URL and Facebook share URL.
- [ ] Implement "Copy to Clipboard" with visual feedback.
- [ ] Position share buttons elegantly below content.

---

## 3. Multilingual Support (EN, FR, ES)

**Priority:** Medium | **Complexity:** Medium | **Effort:** ~5 hours

### Goal

Make the app available in English, French, and Spanish to reflect the global nature of the content.

### Tasks

- [ ] Enable Django i18n middleware and configure `LANGUAGES`.
- [ ] Add language picker (🇬🇧 🇫🇷 🇪🇸) in header.
- [ ] Create translation files for UI strings.
- [ ] Store language in `localStorage`.

---

## 4. PWA (Progressive Web App) Support

**Priority:** Low | **Complexity:** Medium | **Effort:** ~4 hours

### Goal

Enable "Add to Home Screen" and basic offline shell.

### Tasks

- [ ] Create `manifest.json` with app name, icons, theme colors.
- [ ] Create service worker to cache static assets.
- [ ] Register service worker in `index.html`.
- [ ] Generate app icons.

---

## 5. User Accounts & Favorites

**Priority:** Low | **Complexity:** High | **Effort:** ~8+ hours

### Goal

Enable user registration/login to save favorites across devices.

### Tasks

- [ ] Create `Favorite` model.
- [ ] Set up Django authentication views.
- [ ] Add "heart" icon to save favorites.
- [ ] Sync favorites to backend on save.

---

## 6. Daily Horoscope Section

**Priority:** Low | **Complexity:** Low | **Effort:** ~3 hours

### Goal

Add a "STARS" tab. Kept as legacy request but lower priority than global art content.

### Tasks

- [ ] Research free horoscope APIs.
- [ ] Add zodiac sign selector.
- [ ] Display horoscope with zodiac symbol.

---

## 7. Automated Design System

**Priority:** Medium | **Complexity:** High | **Effort:** ~10 hours

### Goal

Implement an automated design system to ensure consistency across the application, streamline development, and facilitate easier theme management and component styling.

### Tasks

- [ ] Define design tokens (colors, spacing, typography, shadows)
- [ ] Create CSS custom properties structure
- [ ] Implement component library documentation
- [ ] Set up theme switching mechanism
- [ ] Create neumorphic design utilities
- [ ] Document design patterns and guidelines

---

## 8. Daily Email/Push Notification

**Priority:** Very Low | **Complexity:** High | **Effort:** ~10+ hours

### Goal

Send users a daily "ritual" email with curated content.

### Tasks

- [ ] Set up Celery with Redis/RabbitMQ.
- [ ] Create `Subscription` model.
- [ ] Build daily email template.

---

## Summary: Implementation Roadmap

| Order | Feature | Priority | Time Est. | Why? |
|-------|---------|----------|-----------|------|
| 1 | **Content Diversification** | **High** | 8h | **Core Value**: Elevates content quality and global representation. |
| 2 | Social Sharing | Medium | 2h | Quick win for growth. |
| 3 | Multilingual | Medium | 5h | Supports global audience. |
| 4 | PWA Support | Low | 4h | Better mobile UX. |
| 5 | User Accounts | Low | 8h+ | Retention. |
| 6 | Horoscope | Low | 3h | Fun extra, not core. |
| 7 | **Automated Design System** | **Medium** | 10h | Consistency and maintainability. |
| 8 | Daily Email | Very Low | 10h+ | High effort, low immediate ROI. |
