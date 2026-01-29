# Deployment Checklist — Goethe Art App

A comprehensive checklist to ensure a smooth, secure, and professional deployment.

---

## 🔐 Security (Pre-Deployment)

- [x] Move `SECRET_KEY` to `.env` file
- [x] Add `.env` to `.gitignore`
- [ ] Generate a **new SECRET_KEY** for production (never reuse dev key)
  ```bash
  python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
  ```
- [ ] Set `DEBUG=False` in production `.env`
- [ ] Configure `ALLOWED_HOSTS` with your domain(s)
- [ ] Remove or secure `verify=False` in `proxy_image()` view
- [ ] Review all API keys and credentials

---

## 📦 Dependencies & Requirements

- [x] All packages listed in `requirements.txt`
- [ ] Pin package versions for reproducibility:
  ```bash
  pip freeze > requirements.txt
  ```
- [ ] Add `gunicorn` for production WSGI server:
  ```
  gunicorn==21.2.0
  ```
- [ ] Add `whitenoise` for static file serving:
  ```
  whitenoise==6.6.0
  ```

---

## 🗂️ Static Files

- [ ] Add `STATIC_ROOT` to `settings.py`:
  ```python
  STATIC_ROOT = BASE_DIR / 'staticfiles'
  ```
- [ ] Add `whitenoise` middleware (after `SecurityMiddleware`):
  ```python
  MIDDLEWARE = [
      'django.middleware.security.SecurityMiddleware',
      'whitenoise.middleware.WhiteNoiseMiddleware',  # Add this
      ...
  ]
  ```
- [ ] Generate `favicon.ico` from `favicon.png` for older browsers:
  ```bash
  # Use online converter (favicon.io) or ImageMagick:
  magick convert favicon.png -define icon:auto-resize=32,16 favicon.ico
  ```
- [ ] Run `collectstatic` before deployment:
  ```bash
  python manage.py collectstatic --noinput
  ```
- [ ] Add `staticfiles/` to `.gitignore`

---

## 🗄️ Database

- [ ] Run migrations on production:
  ```bash
  python manage.py migrate
  ```
- [ ] Consider PostgreSQL for production (SQLite is not recommended)
- [ ] Back up database before major updates

---

## ⚡ Caching

> [!IMPORTANT]
> The app uses file-based caching in development. For production, switch to Redis or Memcached for better performance.

- [ ] Install Redis on your production server
- [ ] Add `django-redis` to requirements:
  ```
  django-redis==5.4.0
  ```
- [ ] Update `CACHES` in `settings.py` for production:
  ```python
  CACHES = {
      'default': {
          'BACKEND': 'django_redis.cache.RedisCache',
          'LOCATION': 'redis://127.0.0.1:6379/1',
          'OPTIONS': {
              'CLIENT_CLASS': 'django_redis.client.DefaultClient',
          }
      }
  }
  ```
- [ ] Add `cache/` to `.gitignore` (already done)

## 🌐 Hosting Platform Setup

### Environment Variables to Set

> [!IMPORTANT]
> Your `.env` file is **not pushed to GitHub**. You must configure these on your hosting platform.

| Variable | Example Value | Notes |
|----------|---------------|-------|
| `SECRET_KEY` | `your-production-secret-key` | Generate a new one! |
| `DEBUG` | `False` | **Never** `True` in production |
| `ALLOWED_HOSTS` | `yourdomain.com,www.yourdomain.com` | Comma-separated |

### Platform-Specific Files

#### For PythonAnywhere:
- No extra files needed; configure WSGI in the dashboard

#### For Heroku:
- [ ] Create `Procfile`:
  ```
  web: gunicorn goethe_project.wsgi
  ```
- [ ] Create `runtime.txt`:
  ```
  python-3.11.7
  ```

#### For Railway/Render:
- [ ] Set start command in dashboard:
  ```
  gunicorn goethe_project.wsgi
  ```

---

## ✅ Pre-Launch Testing

- [ ] Test all tabs load correctly (SEE, READ, LISTEN, REFLECT)
- [ ] Test error handling (disconnect internet, check graceful failures)
- [ ] Test on mobile devices (responsive design)
- [ ] Check browser console for JavaScript errors
- [ ] Verify HTTPS works correctly
- [ ] Test image proxy with various Met Museum artworks

---

## 📊 Monitoring & Logging

- [ ] Set up error logging (Sentry, Rollbar, or Django logging)
- [ ] Monitor API rate limits (Met Museum, ZenQuotes, YouTube)
- [ ] Set up uptime monitoring (UptimeRobot, Pingdom)

---

## 🚀 Launch Day

- [ ] Deploy to production
- [ ] Verify `DEBUG=False` is active
- [ ] Check that static files load correctly
- [ ] Test all functionality one more time
- [ ] Share your creation! 🎉

---

## 📝 Post-Launch

- [ ] Set up automatic backups
- [ ] Document any custom configurations
- [ ] Plan maintenance schedule
- [ ] Collect user feedback

---

## 🔄 Git Workflow Reminders

```bash
# Before making changes
git pull origin main

# After making changes
git add .
git commit -m "Descriptive commit message"
git push origin main
```

> [!CAUTION]
> **Never commit:**
> - `.env` (contains secrets)
> - `db.sqlite3` (local database)
> - `.venv/` (virtual environment)
> - `staticfiles/` (generated files)

---

## Quick Reference: Production vs Development

| Setting | Development | Production |
|---------|-------------|------------|
| `DEBUG` | `True` | `False` |
| `SECRET_KEY` | Any (dev only) | **New, secure key** |
| `ALLOWED_HOSTS` | `localhost,127.0.0.1` | Your actual domain |
| `Database` | SQLite | PostgreSQL (recommended) |
| `Static Files` | Django serves | Whitenoise/CDN |
| `HTTPS` | Optional | **Required** |

---

> [!NOTE]
> This checklist covers the essentials. For advanced deployments, consider adding: CDN for static assets, Redis for caching, CI/CD pipelines, and automated testing.
