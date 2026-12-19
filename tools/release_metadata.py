"""Create release metadata and, when available, package the prior game."""
import hashlib
import json
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent.parent
mode = sys.argv[1]
if mode == "previous":
    folder = pathlib.Path(sys.argv[2])
    try:
        meta = json.loads((folder / "version.json").read_text(encoding="utf-8"))
        data = (folder / "index.html").read_bytes()
        sha = hashlib.sha256(data).hexdigest()
        if len(data) < 100000 or b"</html>" not in data or (meta.get("sha256") and meta["sha256"] != sha):
            raise ValueError("Invalid previous game")
        build = int(meta["build"])
        if build <= 0:
            raise ValueError("Invalid previous build")
        match = re.search(rb"GAME_VERSION='([^']+)'", data)
        (root / "app/rollback-previous.html").write_bytes(data)
        (root / "app/rollback-previous.json").write_text(json.dumps({
            "build": build, "sha256": sha, "version": match[1].decode() if match else "previous"
        }), encoding="utf-8")
        print("Packaged previous game", build)
    except (OSError, ValueError, KeyError) as exc:
        print("Previous game unavailable:", exc)
elif mode == "current":
    out = root / "out"
    data = (out / "index.html").read_bytes()
    meta = {"build": int(sys.argv[2]), "app": int(sys.argv[3]),
            "version": (root / "tools/version.txt").read_text().strip(),
            "sha256": hashlib.sha256(data).hexdigest()}
    (out / "version.json").write_text(json.dumps(meta), encoding="utf-8")
