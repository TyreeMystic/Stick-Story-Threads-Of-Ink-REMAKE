# Makes game/index.html = the original HTML game, untouched, plus the desktop update patch at the very end.
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "game" / "original.html").read_text(encoding="utf-8")
PATCHES = ["remaster.js", "fixes.js", "lighting2.js", "chapters.js", "updates_patch.js"]
PATCHES = [f for f in PATCHES if (root / "tools" / f).exists()]
patch = "\n".join((root / "tools" / f).read_text(encoding="utf-8") for f in PATCHES)
i = src.rfind("</script>")
assert i > 0
(root / "game" / "index.html").write_text(src[:i] + "\n" + patch + "\n" + src[i:], encoding="utf-8")
print("game/index.html built")
