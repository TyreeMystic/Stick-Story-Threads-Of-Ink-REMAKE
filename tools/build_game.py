# Makes game/index.html = the original HTML game, untouched, plus the desktop update patch at the very end.
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "game" / "original.html").read_text(encoding="utf-8")
# Ship the pinned connection library with the game. Signaling still needs internet.
peer = (root / "tools" / "vendor" / "peerjs-1.5.4.min.js").read_text(encoding="utf-8")
peer = peer.split("//# sourceMappingURL=")[0]
assert "</script" not in peer.lower()
src = src.replace("</head>", "<script>" + peer + "</script></head>", 1)
ver = (root / "tools" / "version.txt").read_text().strip()
assert "const GAME_VERSION='25.1';" in src
src = src.replace("const GAME_VERSION='25.1';", "const GAME_VERSION='" + ver + "';")
# Replace the title-only label with a single display overlay outside the camera.
_title_version = "{const _dt=drawTitle;drawTitle=function(){_dt.apply(this,arguments);ctx.save();ctx.globalAlpha=0.55;text('v'+GAME_VERSION,W-12,16,12,'#fff','right',FONT,'700');ctx.restore();};}"
assert src.count(_title_version) == 1
src = src.replace(_title_version, """{
 const badge=document.createElement('span');
 badge.id='game-version';
 badge.textContent='v'+GAME_VERSION;
 badge.style.cssText='position:fixed;top:6px;right:8px;pointer-events:none;z-index:2147483646;font:600 clamp(11px,1vw,15px)/1.4 Segoe UI,sans-serif;letter-spacing:.04em;color:#fffc;background:#0a0c14a8;padding:1px 6px;border-radius:4px';
 document.body.appendChild(badge);
}""")
import importlib.util
_sp = importlib.util.spec_from_file_location("src_edits", root / "tools" / "src_edits.py"); _m = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_m)
for a, b in _m.EDITS:
    assert src.count(a) == 1, "source edit must match once: " + a[:60]
    src = src.replace(a, b)
# Legacy recordings have synth fallbacks in SONGS. Keep effects and game-over audio.
import re
src, removed = re.subn(r"\bm_[a-z0-9_]+:'[A-Za-z0-9+/=]{40000,}',", "", src)
assert removed == 11, "Check legacy audio before changing the compact build"
# Part V scrolls across multiple screens vertically. Keep the original bounds elsewhere.
for before, after in [
    ("ctx.translate(Math.round(-cam.x+sx),Math.round(sy));", "ctx.translate(Math.round(-cam.x+sx),Math.round(sy-(G.course?.scroll||0)));"),
    ("if(this.y>H+80)this.hazardHit(true);", "if(this.y>(G.course?.id==='threadways'?46*TILE:H+80))this.hazardHit(true);")
]:
    assert src.count(before)==1
    src=src.replace(before,after)
# Avoid expensive lighting and character drawing for enemies well outside the view.
_draw_enemies = "for(const e of G.enemies)e.draw();"
assert src.count(_draw_enemies) == 1
src = src.replace(_draw_enemies, "for(const e of G.enemies)if(smoothVisible(e,cam))e.draw();")
# Slightly more forgiving platform jumps at the edge and just before landing.
for _old, _new in [
    ("if(pressed('jump'))this.buffer=7;", "if(pressed('jump'))this.buffer=9;"),
    ("this.jumps=1;this.airDash=1;this.coyote=6;", "this.jumps=1;this.airDash=1;this.coyote=8;"),
]:
    assert src.count(_old) == 1, "movement edit must match once: " + _old
    src = src.replace(_old, _new)
PATCHES = ["speed.js","behind.js","remaster.js", "fixes.js", "lighting2.js", "chapters.js", "pathlight.js", "safety.js", "settings_ui.js", "updates_patch.js","cinema.js","logofonts.js","logo.js","menus.js","animation.js","movement.js","acting.js","fights.js","enemyanim.js","gun.js","classic.js","intro.js","camera.js","appupdate.js","clouds.js","wind.js","windv2.js","gameplay2.js","training.js","wardrobe.js","weapon.js","wardrobe2.js","gadgets.js","town.js","town_detail.js","music2.js","lobbymusic.js","housemusic.js","castlife.js","patchnotes.js","pc.js","charms.js","bossrush.js","ngplus.js","bossmusic.js","trophies.js","achievements.js","menuscenes.js","wardrobe3.js","inkstyle.js","fallkills.js","ending2.js","fireglow.js","fix362.js","coop.js","inksync.js","misc386.js","savebak.js","coopx.js","coopspecial.js","miniplayer.js","performance.js","weight.js","character_motion.js","story_polish.js","motion_finish.js","companion_talk.js","net_resilience.js","coop_relay.js","route_courses.js","world_finish.js","dialogue_pass.js","ink_lifts.js","pixel_scenery.js","companion_memories.js","quick_settings.js","menu_finish.js","pixel_finish.js"]
PATCHES.append("daily_fold.js")
PATCHES.append("coop_render_smooth.js")
PATCHES.append("ink_ferries.js")
PATCHES.append("chapter_guidance.js")
PATCHES.append("course_preview.js")
PATCHES.append("world_audio.js")
PATCHES.append("ledge_assist.js")
PATCHES.append("scene_dialogue.js")
PATCHES.append("settings_search.js")
PATCHES.append("adaptive_lighting.js")
PATCHES.append("adaptive_effects.js")
PATCHES.append("background_budget.js")
PATCHES.append("house_menu_layout.js")
PATCHES.append("footfalls.js")
PATCHES.append("course_ghosts.js")
PATCHES.append("sharp_screen.js")
PATCHES.append("sharp_clouds.js")
PATCHES.append("remake_courses.js")
PATCHES.append("remake_campaign_art.js")
PATCHES.append("clean_menus.js")
PATCHES.append("combat.js")
PATCHES.append("current_settings.js")
PATCHES.extend(["ascents.js","choir_assets.js","hollow.js","hold_line.js","discord.js","solo_story.js","story_routes.js","rehearsal.js","threadways.js"])
import subprocess as _sp, sys as _sys
_sp.run([_sys.executable,str(root/"tools"/"gen_patchnotes.py")])
PATCHES = [f for f in PATCHES if (root / "tools" / f).exists()]
import json, os, subprocess
_mt = root / "music" / "tracks.json"
_tracks = json.loads(_mt.read_text()) if _mt.exists() else {}
_sha = os.environ.get("GITHUB_SHA") or ""
if not _sha:
    try: _sha = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
    except Exception: _sha = "main"
MUSIC_HEAD = "const MUSIC_TRACKS=" + json.dumps(_tracks, separators=(",", ":")) + ";const MUSIC_BASE='https://raw.githubusercontent.com/TyreeMystic/Stick-Story-Threads-Of-Ink-REMAKE/" + _sha + "/music/';"
patch = MUSIC_HEAD + "\n" + "\n".join((root / "tools" / f).read_text(encoding="utf-8") for f in PATCHES)
import base64
jet = base64.b64encode((root / 'tools' / 'jet_game.html').read_bytes()).decode('ascii')
patch += "\nconst JET_SOURCE='" + jet + "';\n" + (root / 'tools' / 'jet_pc.js').read_text(encoding='utf-8')
i = src.rfind("</script>")
assert i > 0
(root / "game" / "index.html").write_text(src[:i] + "\n" + patch + "\n" + src[i:], encoding="utf-8")
print("game/index.html built")
# an env flag keeps the normal build exactly as it was: EXPERIMENTAL=1 adds the experimental save block
import os as _os
if _os.environ.get("EXPERIMENTAL") != "1":
    raise SystemExit(0)

# ---- the EXPERIMENTAL release: the same game, plus the separate-save / full-save block at the very end.
# Only the experimental tag is built from this; "latest" is untouched.
_exp = (root / "tools" / "experimental_saves.js").read_text(encoding="utf-8")
_out = root / "game" / "index.html"
_g = _out.read_text(encoding="utf-8")
_k = _g.rfind("</script>")
assert _k > 0
_out.write_text(_g[:_k] + "\n" + _exp + "\n" + _g[_k:], encoding="utf-8")
print("experimental build: game/index.html + experimental_saves.js")

# ---- the fake Spotify app: experimental only, the song is embedded in the file so it needs no internet
_fs = (root / "tools" / "fake_spotify.js").read_text(encoding="utf-8")
_g = _out.read_text(encoding="utf-8")
_k = _g.rfind("</script>")
assert _k > 0
_out.write_text(_g[:_k] + "\n" + _fs + "\n" + _g[_k:], encoding="utf-8")
print("experimental build: + fake_spotify.js")

