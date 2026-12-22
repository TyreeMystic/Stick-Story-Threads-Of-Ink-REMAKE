# Mystie

## Play in the browser
`Web/` is the browser version. It needs a web server (opening index.html straight from the disk will not work): `python3 -m http.server` inside `Web/`, then open http://localhost:8000

## Open in Unreal
1. Install Unreal Engine 5.6 (other 5.x versions may work: Unreal then asks to convert) and Visual Studio 2022 with "Game development with C++".
2. Double-click `Mystie.uproject`. Say Yes when it asks to build the missing module.
3. The first time, the editor imports the models and builds the level by itself. This takes a few minutes. When the log says "Mystie: ready", press Play.
4. If the import did not run: Tools > Execute Python Script > `Content/Python/mystie_setup.py`.

This project was written without Unreal at hand. The first build may need small fixes: send the red lines from the Output Log.

## Controls
WASD move, mouse look, left click attack, Space dodge, E touch the sword (strength and speed for one minute), Q lock on, R start again.

Controller (Xbox / PlayStation): left stick move, right stick look, X / Square attack, A / Cross dodge, Y / Triangle touch the sword, RB / R1 lock on, Menu / Options pause (browser version).

## Where things are
- `Source/Mystie/MystieCore.h`: every rule of the game. Unreal, the browser version and the test all use this one file.
- `Source/Mystie/MystiePawn.cpp`: shows the rules in Unreal. `MystieAnim.cpp`: plays the moves.
- `Tools/game/test.cpp`: plays the game by itself and checks the rules. `Tools/game/build.sh`: rules to browser (run after every change to the rules).
- `Tools/art/`: the models, pictures and moves. `export_game.py` writes `MystieData.h` and the browser's data.
