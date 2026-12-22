# Mystie: design brief

A new 3D Unreal Engine game about Mystie. It is not Stick Story and shares no
story, characters, art, music or code with it. Final title: to be decided.

## Direction from the creator
- 3D action adventure: story, exploration, sword combat, bosses, upgrades, outfits.
- Take the *feel* of Metro Gravity's look and gameplay. No gravity mechanics and no
  music or rhythm based combat. Original characters, places and bosses.
- Serious story, slight horror and mystery.
- Real, detailed backgrounds and textures instead of the plain white in the videos.

### Mystie (playable)
- He is a boy. White skin, white hair, white eyes. **No glasses, no eyelashes.**
- Hair (from the "vs Mystie" videos, mixed with Midoriya and Shigaraki): a wide, round
  cloud in stepped layers down to the neck, each wave ending in an outward flick. One long
  middle lock points down between the eyes.
- Face: large, small forehead, strong flat brows, big wide eyes with a tiny narrow pupil.
- Head big, hair not oversized.
- Hair is like a lion's mane: thick clumps push outwards, only some hang down.
  Curly-spiky, not sharp: few, fat, round clumps ending in a soft point (think Midoriya /
  Mina Ashido fluff). The creator chose the back of
  "big clumps", with front and side pieces that blend together, some hanging down, and a low
  fringe (`HAIR=F`, the default in `Tools/art/mystie.py`).
  All one sculpt: front hair must sweep into the sides with no helmet-like edge.
  Keep it fairly close to the head, not wide.
  Fringe follows the creator's drawings: round arch over his right eye, ONE point between the
  eyes, then a long sweep up and over his left eye, with an ink line along the edge.
- Face copies the creator's drawings (this replaces the earlier round Midoriya eyes): wide flat
  tired eyes, one heavy lid sloping to the nose, small hollow oval pupil with no iris ring, thin
  brow line, flat oval nose with a dot under it, mouth of two thin dashes.
- Tall, long legs. The scarf is a separate thick piece resting on top of the jumper.
- **No sheath.** The katana goes down through the scarf into his jumper. It does not want to
  hurt him, so the blade goes soft like cloth while stored and turns hard when drawn.
- Clothes: maroon knitted **jumper** with sleeves cut halfway up the arm, tight black thermals
  underneath, dusty brown tattered scarf worn loose below the chin, dark trousers, trainers. Modern, **not medieval**. Smooth shapes, not lumpy.
- Weapon: a **katana**, kept in his scarf.
- Outfit idea: the pink jumper from *GUWI VS MYSTIE*.
- Body: solid and athletic, **not slim**.
- Nerdy, keeps to himself, only cares about people he values. He cannot cry.
- Around other people he goes quiet. Alone with her he talks a lot.
- The sword is kept in his scarf. Touching it gives strength and speed. After he lets
  go the power lasts 1 minute, then he is normal until he holds it again.
- The sword means a lot to him. He never explains why, and neither does the game.

### The girl (playable, plays differently; name to be decided)
- White hair, very nice outfits, very happy, talks a lot, often speaks for Mystie.
- They love each other and both know it, but never say it. Others find it weird.

## Rejected: do not repeat
- The first character models: thin bodies, stick limbs, glasses, doll faces.

## Research
Viewed: channel titles, thumbnails, stills from six "vs Mystie" videos and short previews of
three. The full videos have not been watched (YouTube asks for a sign-in here).
Metro Gravity's nine store screenshots: one smooth body per character, strong silhouettes,
chunky clothes, crisp pixel textures, dark places lit by one strong colour, big orange
hit sparks, pixel portraits beside the dialogue.

My Hero Academia: All's Justice (creator's reference for model quality): cel shading with one
hard shadow edge, flat colours, a few drawn fold lines, thin ink outlines, sharp leaf-shaped
hair, visible neck, chest narrowing to the waist. Used for technique only.

From web search:
- Metro Gravity: described as retro PS1/PS2-era low poly with modern real-time lighting.
  Players single out the bosses, each with its own way to be fought. Common complaint:
  the game does not explain what you can do.
- Pseudoregalia: low-poly models, crunchy textures, simple UI, foreboding places.
- Midoriya: round face, short fluffy hair that curls at odd angles, large round eyes.
- Shigaraki: messy pale hair, neck length, longer later.
- Bosses: a watched-back death should show what to do differently; new phases should
  change behaviour and the arena; falling off should not kill more than the boss.

## Rules this gives us
1. Every boss has its own way to be beaten; swinging repeatedly is never enough.
2. Teach each move in a safe spot before it is needed.
3. Approve Mystie's model from pictures before building the rest of the cast.

## Hoshi, the second playable character: the creator chose 3, Stargazer
Built by `Tools/art/girl.py` (`LOOK=1|2|3`). All: white hair, big bright eyes, blush, always
smiling, a bit shorter than Mystie, bright colours against his dark ones.
1. Sunny: fluffy bob with a side ponytail, yellow puffer jacket, navy pleated skirt. Fast kicks.
2. Ribbon: very long twin tails, cherry-red coat-dress with a flower hem. Ribbons that grab and whip.
3. Stargazer: long loose hair, little horns (from the creator's "KEEP YOUR HEAD UP" short), star
   cape. Thrown star magic from a distance.
Sunny and Ribbon can become unlockable outfits. The fighting styles are proposals.
Her name is **Hoshi** (Japanese for "star"), picked by the creator.

## Movement
`rig.py` (skeletons, skin weights, limbs that reach for a target), `anim.py` (the moves), `play.py`
(preview frames), `export_fbx.py` (one FBX each in `Content/Raw/Fbx`: mesh, skeleton, all moves).
- Mystie, 33 bones: standing (6 s), slow breaths, a glance each way, one quiet pull at his scarf; low hard sprint;
  attack = draw and cut down across, step through and cut back, leap and slam (1.6 s in all). The soft
  sword goes hard as it leaves the scarf and soft again when put back: bones `sword_soft` and
  `sword_hard` scale to nothing to swap. He draws left-handed. The attack moves the root bone 104 cm.
- Hoshi, 37 bones: standing (5 s), weight on one hip, hand on her waist, the other talks along with her; a real sprint
  (the creator found skipping too childish, and bouncing on the spot jittery: keep both calm and grown-up); attack = crouch, leaping
  spin, throw a star, happy little hop back (1.3 s, moves 26 cm).
- What keeps it from looking stiff: hips lead and chest, head and free arm follow late and overshoot
  (`LOOSE`), shoulders move with the arms, empty hands trail, eyes stay on the target, big wind-ups.
- Faces are swapped pictures (`_blink`, `_happy`, `_smile`, `_oh`); `face_of` in `anim.py` has the timing.
- Hair, scarf tails and cape are springs, baked into the moves. Skirt follows the thighs.
- The cut trail and the flying star are preview only. Unreal needs its own effects for them.

## First area: the festival town at night

A star festival was about to start. The lanterns are lit, the stalls are full, the shops are open, and there is nobody
in the streets. Every clock stands at seven minutes past three. *(This story idea is a proposal, not settled.)*

The way through: locked town gate, bus stop, bending street with the cafe, the bookshop (Mystie's kind of place) and the
toy shop, over the canal bridge, into the round square with the clock tower. The square is the boss arena, 23 m across.

Things to notice:
- some windows have somebody standing in them, looking out
- one street lamp near the toy shop is dead
- "missing" posters hang next to the festival ones
- a tall figure stands far off in the fog: a Guest (`watcher.msh` was the first stand-in for it)

Files: `Tools/art/town_tex.py` (textures), `town.py` (builds the town), `town_view.py` (preview pictures),
`town_check.py` (walk test and map), `export_town.py` (`Content/Raw/Fbx/Town.fbx`, one object per building).
`Content/Raw/town.json` holds the start point, the lamps and the collision boxes for Unreal.

Not done yet: going inside buildings, side alleys, sound, flickering lamps. Fog, glow, moon and stars are made
by the preview and have to be set up again in Unreal. Nothing here has been opened in Unreal yet.

## First enemy: the Guest

A festival-goer that never went home. About 2.9 m to the top of the hood, a cracked smiling mask, much too long arms,
and a festival robe covered in paper wishes it has taken from people. *(Name and story are proposals.)*

- **The star:** a star lantern hangs from the tip of its hood, like an anglerfish's light. Among the lanterns in the fog
  it looks like one more, until it moves.
- **How to read it:** the star turns red 0.7 s, and the eyes snap open 0.5 s, before the first claw lands. Gold star = safe,
  red star = act. This is a colour *and* a face *and* a raised arm, so it does not depend on colour alone.
- **How to beat it (proposal):** hitting it while the star is red breaks its attack and makes the light flicker.
- When it dies the star goes out and the robe falls flat. There was never anybody inside.

Moves: idle (6 s, slow head tilt that snaps back), walk (glides, no steps, 126 cm/s), attack (claw, then the other claw
back, 2.6 s, moves 132 cm), hurt (1 s), die (3 s). 56 bones; hood, star, skirt and bow swing by themselves.
Files: `guest.py` (paint and model), `guest_anim.py` (skeleton, moves, `look_of` = mask and star colour per frame),
`guest_play.py` (preview), `town_fight.py` (the fight film), `export_fbx.py guest` -> `Content/Raw/Fbx/Guest.fbx`.
The mask is a swapped picture (`guest_mask`, `_angry`, `_broken`), the star a swapped colour (`lan_gold`, `lan_red`, off).
The slash and hit sparks are preview only. Not done: its thinking (when to follow, when to strike), sound, health.

## Playable (first version)
- One area: the festival street, the bridge and the square, with six Guests. Beating all six clears it. The bridge is a resting place: fall after it and you wake there.
- Mystie: run, three-hit combo, dodge (claws pass through him), lock on, hurt, fall. Touching the sword (E, or any attack) gives strength and speed for one minute: he runs about half as fast again.
- Gold star: the sword does about half damage and the Guest keeps coming. Red star: a blow does double damage and breaks its attack. After that, or after three blows on a gold star, its next attack is furious: it cannot be broken, only dodged.
- Only one Guest attacks at a time. A freed wish gives back a quarter of his health.
- The rules are in Source/Mystie/MystieCore.h, shared by Unreal and the browser version.
- Not in yet: jump, Hoshi, bosses, upgrades, outfits, talking, saving, music. The Unreal version has no sound.
