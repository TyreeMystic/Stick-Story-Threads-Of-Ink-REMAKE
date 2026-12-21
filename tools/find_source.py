"""Compact project search. Results point to the editable sources, not bundles."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parent.parent
args = sys.argv[1:]
query = " ".join(args).casefold()
paths = [root / "game/original.html", root / "package.json"]
for folder in ("tools", "app"):
    paths.extend(sorted(p for p in (root / folder).iterdir()
                        if p.suffix in {".js", ".cjs", ".html", ".py"}))
paths = [p for p in paths if not p.name.startswith("rollback-previous")]
media = re.compile(r"[A-Za-z0-9+/=]{500,}")
symbols = re.compile(r"\b(?:function|class|const|def)\s+([A-Za-z_$][\w$]*)")
total = slim = hits = 0
for path in paths:
    rel = path.relative_to(root).as_posix()
    total += path.stat().st_size
    names = []
    with path.open(encoding="utf-8") as source:
        for number, line in enumerate(source, 1):
            if len(line) >= 500:
                line = media.sub("<media>", line)
            slim += len(line.encode())
            if not query:
                names.extend(symbols.findall(line))
                continue
            pos = line.casefold().find(query)
            if pos >= 0:
                hits += 1
                if hits <= 20:
                    print(f"{rel}:{number} {line[max(0,pos-55):pos+115].strip()}")
    if not query:
        print(rel, " ".join(dict.fromkeys(names))[:78])
if query:
    print(f"{hits} matching lines" + (" (first 20 shown)" if hits > 20 else ""))
else:
    print(f"{len(paths)} files, {total:,} bytes, {slim:,} bytes without media")
