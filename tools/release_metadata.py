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
    version = (root / "tools/version.txt").read_text().strip()
    previous_file = root / "app/rollback-previous.json"
    previous = json.loads(previous_file.read_text(encoding="utf-8")) if previous_file.exists() else None
    meta = {"build": int(sys.argv[2]), "app": int(sys.argv[3]),
            "version": version,
            "sha256": hashlib.sha256(data).hexdigest()}
    (out / "version.json").write_text(json.dumps(meta), encoding="utf-8")
    previous_version = previous.get("version", "unavailable") if previous else "unavailable"
    previous_build = previous.get("build", "") if previous else ""
    current_label = f"{version} (recommended)"
    previous_label = f"{previous_version} (rollback)" + (f" - build {previous_build}" if previous_build else "")
    (root / "build/installer_versions.nsh").write_text(
        f'!define STICK_CURRENT_LABEL "{current_label}"\n'
        f'!define STICK_PREVIOUS_LABEL "{previous_label}"\n', encoding="utf-8")

