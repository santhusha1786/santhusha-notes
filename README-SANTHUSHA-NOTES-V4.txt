SANTHUSHA NOTES V4 — Motivational Wallpaper + Mobile PWA

What's new
- Motivational sunrise wallpaper on the Today dashboard.
- Message: “Dream big. Start small. Stay consistent. Your progress matters.”
- Wallpaper adapts for light and dark themes and mobile screens.
- PWA manifest, app icons and service worker registration for Add to Home Screen / offline shell.

Run locally on Ubuntu
1. Extract the project.
2. cd into the Santhusha-Notes folder.
3. Run: python3 -m http.server 5500
4. Open http://localhost:5500

Mobile use
- localhost on your laptop is not reachable from mobile data/internet.
- Publish this static project using GitHub Pages or another HTTPS static host.
- Open the published HTTPS URL on your phone.
- Android Chrome: menu (⋮) > Install app or Add to Home screen.
- iPhone Safari: Share > Add to Home Screen.
- Sign in with the same Santhusha Notes account on each device for Supabase page/task/file sync.
- Browser localStorage is device-specific; only cloud-synced records appear on another device.
- Offline support caches the app shell; cloud data operations still require internet.

GitHub
- Suggested repository name: santhusha-notes
- Copy the contents of this folder (not the enclosing ZIP) to the repository root.
- Do not commit private keys, service-role keys, passwords, or personal exports.
- The Supabase publishable/anon key is designed for browser use, but database/storage Row Level Security must remain enabled.
- A GitHub Pages website is public to visitors. Do not publish private notes or credentials in the repository.
- For project repository Pages URL: https://santhusha1786.github.io/santhusha-notes/ (after repository creation and Pages deployment).

Git commands (after creating an empty repository named santhusha-notes under santhusha1786):
  cd /path/to/Santhusha-Notes
  git init
  git branch -M main
  git add .
  git commit -m "Release Santhusha Notes V4"
  git remote add origin https://github.com/santhusha1786/santhusha-notes.git
  git push -u origin main

Then configure GitHub Pages:
Settings > Pages > Build and deployment > Deploy from a branch > main > /(root) > Save.
Wait for deployment, then open:
https://santhusha1786.github.io/santhusha-notes/

Supabase
- Keep supabase-config.js with the browser-safe URL and publishable/anon key.
- Never use a service-role/secret key in browser code.
- Keep RLS enabled and test policies before using real notes.
