# Makes game/index.html = the original HTML game, untouched, plus the desktop update patch at the very end.
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "game" / "original.html").read_text(encoding="utf-8")
patch = (root / "tools" / "updates_patch.js").read_text(encoding="utf-8")
i = src.rfind("</script>")
assert i > 0
(root / "game" / "index.html").write_text(src[:i] + "\n" + patch + "\n" + src[i:], encoding="utf-8")
print("game/index.html built")
