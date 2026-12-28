# Santhusha Notes

A personal and professional notes workspace with a motivational sunrise wallpaper, liquid-glass styling, light/dark mode, rich-text notes, tasks, file attachments and Supabase sync.

## Run locally
```bash
python3 -m http.server 5500
```
Open http://localhost:5500.

## Mobile installation
After GitHub Pages is enabled, open the HTTPS site on your phone:
- Android Chrome: menu ⋮ → Install app / Add to Home screen.
- iPhone Safari: Share → Add to Home Screen.
Sign in with the same Supabase account on each device to access cloud-synced pages, tasks and attachments.

## Supabase setup
Run `supabase-migration-v3.sql` in the Supabase SQL Editor. Keep only the browser-safe publishable/anon key in `supabase-config.js`; never place a service-role/secret key in frontend code. Keep Row Level Security enabled.

## GitHub Pages
The repository default branch is currently `Dev`. Configure Pages under **Settings → Pages → Deploy from a branch → Dev → /(root)**. The expected URL is:
https://santhusha1786.github.io/santhusha-notes/

## Privacy
This repository is public. Do not commit private notes, user exports, passwords, service-role keys or other secrets. The Supabase publishable key is intended for browser clients, but data security depends on correct RLS and Storage policies.
