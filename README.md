# Mellon B1

Mellon B1 is an independent practice app for the telc Deutsch B1 exam, built with Google Antigravity.

[Open the live app](https://turantoprakbilge.github.io/mellon-b1/)

## Practice

- Work through reading, listening, writing, speaking, and language-elements exercises.
- Take mock exams and revisit mistakes in the review ledger.
- Listen to prerecorded German audio in the listening exercises.

The app uses React, TypeScript, and Vite. Its public practice site runs on GitHub Pages.

## Run as a Windows desktop app

Double-click `MellonB1.exe` in the repository root to launch Mellon B1 in its own desktop window with a system tray icon (matching the portable pattern used in `Pulse`).

- **With Node.js 22.5+ in this repo:** Launches the full local studio (`Express` + `node:sqlite` + local `agy` AI + live Edge Neural German voices) bound to `127.0.0.1` and opens a dedicated borderless app window. If dependencies or `dist/` are missing, a first-time setup dialog offers to install and build automatically.
- **Standalone / without Node.js:** If run next to a static `web/` bundle, serves it from a built-in local HTTP server with MP3 range support; if copied by itself, opens the live hosted app inside a dedicated desktop app window.
- **Tray menu:** Reopen the window, open in your default browser, jump to the hosted site, copy the local URL, open `data/` or server logs, restart the local server, or quit cleanly (stopping the backend).

Create a Desktop shortcut (add `-StartMenu` to also pin it to the Start Menu):

```powershell
powershell -ExecutionPolicy Bypass -File .\create-shortcut.ps1 -StartMenu
```

Rebuild `MellonB1.exe` (and regenerate `desktop/mellon.ico` if missing) with the built-in Windows .NET Framework compiler:

```powershell
powershell -ExecutionPolicy Bypass -File .\desktop\build.ps1
```

## Run locally (dev server)

```bash
npm ci
npm run dev
```

Run `npm test` for the test suite or `npm run build` for a production build. See the [deployment guide](DEPLOY.md) for static hosting and AI backend setup.
