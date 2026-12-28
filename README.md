# Santhusha Notes

A personal and professional note workspace with a motivational sunrise wallpaper, liquid-glass styling, light/dark mode, rich-text notes, tasks, file attachments and Supabase sync.

## Run locally
```bash
python3 -m http.server 5500
```
Then open http://localhost:5500.

## Publish to GitHub Pages
1. Create a repository named `santhusha-notes` under `santhusha1786`.
2. Upload the **contents** of this folder to the repository root.
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/(root)`, then Save.
5. When deployment completes, open `https://santhusha1786.github.io/santhusha-notes/`.

## Install on a phone
Open the deployed HTTPS URL:
- Android Chrome: menu ⋮ → Install app / Add to Home screen.
- iPhone Safari: Share → Add to Home Screen.
Sign in using the same account on every device for cloud-synced pages, tasks and attachments.

## Supabase and privacy
Run `supabase-migration-v3.sql` in the Supabase SQL Editor. Keep the browser-safe publishable/anon key in `supabase-config.js`; never put a service-role/secret key in frontend code. Keep RLS enabled and test access policies.

GitHub Pages sites are public. Do not commit private notes, personal exports, passwords, service-role keys or other secrets.
