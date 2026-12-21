# Finding Stick Story code

- Search with `python tools/find_source.py symbol` for up to 20 short, line-numbered matches. Without arguments it lists files and representative symbols. It skips generated game bundles and masks embedded media.
- For a focused edit, read the matching lines and check later overrides in the PATCHES order in tools/build_game.py. Source is game/original.html plus tools scripts. Electron uses app/main.js and app/preload.js.
- Run `python tools/build_game.py` to regenerate game/index.html. Avoid printing full bundles, music, fake_spotify.js or choir_assets.js. Use `node tools/smoke_performance.cjs` for game checks and `node tools/test_discord.cjs` for offline Discord checks.
