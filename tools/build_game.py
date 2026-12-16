# Makes game/index.html = the original HTML game, untouched, plus the desktop update patch at the very end.
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "game" / "original.html").read_text(encoding="utf-8")
ver = (root / "tools" / "version.txt").read_text().strip()
assert "const GAME_VERSION='25.1';" in src
src = src.replace("const GAME_VERSION='25.1';", "const GAME_VERSION='" + ver + "';")
PATCHES = ["remaster.js", "fixes.js", "lighting2.js", "chapters.js", "pathlight.js", "safety.js", "settings_ui.js", "updates_patch.js","cinema.js","menus.js","animation.js","clouds.js","wind.js","gameplay2.js"]
PATCHES = [f for f in PATCHES if (root / "tools" / f).exists()]
patch = "\n".join((root / "tools" / f).read_text(encoding="utf-8") for f in PATCHES)
i = src.rfind("</script>")
assert i > 0
(root / "game" / "index.html").write_text(src[:i] + "\n" + patch + "\n" + src[i:], encoding="utf-8")
print("game/index.html built")
