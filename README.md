<p align="center">
  <img src="public/logo.svg" width="96" height="96" alt="DeutschDeck Logo" />
</p>

<h1 align="center">DeutschDeck</h1>

<p align="center">
  Independent practice studio for the <strong>telc Deutsch B1</strong> exam — built with Google Antigravity.<br/>
  <a href="https://turantoprakbilge.github.io/DeutschDeck/">Open the live app</a>
</p>

---

## Practice

- Work through reading (`Lesen`), listening (`Hören`), writing (`Schreiben`), speaking (`Sprechen`), and language-elements (`Sprachbausteine`) exercises.
- Take full 300-point mock exams and revisit mistakes in the spaced-repetition review ledger.
- Listen to prerecorded D-A-CH German neural audio in listening exercises.
- Matches the **Broadsheet & Carbon** design language of `SignalDeck` and `SchnappDeck` by default, with an optional **`LOTR` / `STUDIO`** toggle in the header and Settings.

## Run as a Windows desktop app

Double-click `DeutschDeck.exe` in the repository root to launch DeutschDeck in its own desktop window with a system tray icon (matching the portable pattern used in `Pulse`).

- **With Node.js 22.5+ in this repo:** Launches the full local studio (`Express` + `node:sqlite` + local `agy` AI + live Edge Neural German voices) bound to `127.0.0.1` and opens a dedicated borderless app window. If dependencies or `dist/` are missing, a first-time setup dialog offers to install and build automatically.
- **Standalone / without Node.js:** If run next to a static `web/` bundle, serves it from a built-in local HTTP server with MP3 range support; if copied by itself, opens the live hosted app inside a dedicated desktop app window.
- **Tray menu:** Reopen the window, open in your default browser, jump to the hosted site, copy the local URL, open `data/` or server logs, restart the local server, or quit cleanly (stopping the backend).

Create a Desktop shortcut (add `-StartMenu` to also pin it to the Start Menu):

```powershell
powershell -ExecutionPolicy Bypass -File .\create-shortcut.ps1 -StartMenu
```

Rebuild `DeutschDeck.exe` (and regenerate `desktop/deutschdeck.ico` if missing) with the built-in Windows .NET Framework compiler:

```powershell
powershell -ExecutionPolicy Bypass -File .\desktop\build.ps1
```

## Run locally (dev server)

```bash
npm ci
npm run dev
```

Run `npm test` for the test suite or `npm run build` for a production build. See the [deployment guide](DEPLOY.md) for static hosting and AI backend setup.
