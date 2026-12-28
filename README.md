# Santhusha Notes

A personal and professional notes workspace with a motivational sunrise wallpaper, liquid-glass styling, light/dark mode, rich-text notes, tasks, file attachments and Supabase sync.

## Run locally
```bash
python3 -m http.server 5500
```
Open http://localhost:5500.

## Mobile installation
Publish this app over HTTPS, then open its URL on your phone:
- Android Chrome: menu ⋮ → Install app / Add to Home screen.
- iPhone Safari: Share → Add to Home Screen.
Sign in using the same account on each device for cloud-synced pages, tasks and attachments.

## Supabase setup
Run `supabase-migration-v3.sql` in the Supabase SQL Editor. Keep only the browser-safe publishable/anon key in `supabase-config.js`; never put a service-role/secret key in frontend code. Keep Row Level Security enabled.

## Privacy and deployment
This repository is currently private. GitHub Pages public hosting requires making the repository public on GitHub Free (or using a plan that supports Pages for private repositories). Do not commit private notes, passwords, service-role keys, or personal exports.
