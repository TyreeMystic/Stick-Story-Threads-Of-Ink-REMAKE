# Stick Story: Threads of Ink

The HTML game, exactly as it is, running as its own Windows app (Electron) — no browser.

- **Download:** Releases → `latest` → `StickStory.exe` (no install needed).
- **Updates:** every push to `main` builds a new version. In the game, a small green **Update now** appears next to the version number on the title screen (and Settings → Updates for controllers). It only downloads the new game file, so it's quick, and saves are kept.

## Layout
- `game/original.html` — the HTML game, untouched.
- `tools/updates_patch.js` — the only addition: the quiet update link.
- `tools/build_game.py` — makes `game/index.html` (original + patch).
- `app/` — the desktop window and updater.
- F11 or Alt+Enter: fullscreen.

## Windows setup version choice

`StickStory-Setup.exe` opens a setup wizard where you can install the current game or choose the previous build bundled with that release. Choosing the previous build starts the current game first, saves a protected snapshot of your progress, then asks before opening the older build. Use **Settings → Roll back game** from the current version to return later. The portable `StickStory.exe` keeps the existing in-game rollback flow.
