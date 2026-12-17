# pwa

Start page for all my IT projects (Android, iOS, web, tools). A small PWA on GitHub Pages.

**Open:** https://sparkemon.github.io/pwa/

<img src="qr.png" alt="QR code for https://sparkemon.github.io/pwa/" width="180">

## Install

- **Android phone:** scan the QR code, open it in Chrome, tap **Install app** (or menu ⋮ → **Add to Home screen**).
- **Computer (Chrome):** Settings → *On startup* → *Open a specific page* → paste the link. Also Settings → *Appearance* → *Show home button* → paste the link.

## Add or change a project

Edit [`projects.json`](projects.json) on github.com and commit. The site updates in about 1 minute. The app shows the saved list first, then loads the new one and shows "Updated".

```json
{
  "name": "My App",                 // required
  "url": "https://sparkemon.github.io/my-app/", // optional; tap the name to open it
  "icon": "icons/my-app.png",       // optional; no icon = first letter
  "type": "Android",                // Android | iOS | Web | Tool
  "status": "Active",               // Active | Paused | Idea
  "description": "Short text.",
  "tags": ["kotlin", "games"],
  "links": [
    { "label": "Repo", "url": "https://github.com/sparkemon/my-app" },
    { "label": "Play Store", "url": "https://play.google.com/store/apps/details?id=..." }
  ]
}
```

(JSON has no comments. They are only here to explain the fields.)

**Note:** this site is public. Do not put secrets in `projects.json`.

## Files

| File | What it does |
|---|---|
| `index.html`, `styles.css`, `app.js` | The page. Plain HTML, CSS, JS. No build step. |
| `projects.json` | Your project list. |
| `manifest.webmanifest`, `icons/` | Makes it installable. |
| `sw.js` | Offline support. After you change `index.html`, `styles.css` or `app.js`, raise `VERSION` in `sw.js` so phones get the new version. |
| `qr.png` | QR code for the site. |
