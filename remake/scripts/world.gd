extends Node2D

const PlayerScript = preload("res://scripts/player.gd")
const WORLD_ENDS := [0.0, 1850.0, 3700.0, 5550.0]
const ZONES := [
	{"name":"Drowned District", "sky":Color("17182e"), "far":Color("303149"), "near":Color("24263c"), "accent":Color("69cbd0"), "mist":Color("304b5b")},
	{"name":"Paperwood", "sky":Color("2b2635"), "far":Color("555049"), "near":Color("3b3a3b"), "accent":Color("e3ad74"), "mist":Color("596050")},
	{"name":"Lantern Veil", "sky":Color("152a3b"), "far":Color("314356"), "near":Color("26394a"), "accent":Color("f1ba85"), "mist":Color("477078")}
]
const ECHO_POINTS := [Vector2(1135, 496), Vector2(2820, 400), Vector2(4470, 350)]
const ENEMY_STARTS := [Vector2(790, 587), Vector2(1560, 587), Vector2(2400, 587), Vector2(3180, 587), Vector2(4020, 587), Vector2(4920, 587)]

var player: CharacterBody2D
var camera: Camera2D
var ui: CanvasLayer
var objective_label: Label
var status_label: Label
var world_label: Label
var dialogue_panel: PanelContainer
var dialogue_label: Label
var dialogue_open := false
var dialogue_lines: Array[String] = []
var dialogue_index := 0
var echoes := [false, false, false]
var enemies: Array[Dictionary] = []
var pickups: Array[Dictionary] = []
var checkpoint := Vector2(120.0, 520.0)
var attack_burst := 0.0
var time := 0.0
var rescued := false
var title_time := 4.0
var door_hint := ""
var has_progress := false

func _ready() -> void:
	_load_progress()
	_build_level()
	_build_player()
	_build_ui()
	_start_dialogue([
		"THREADWAYS  /  A memory walk beyond the House",
		"Blue: Stay close. These paths are stitched from the pages we saved.",
		"Pink: Then let's see where they lead. Together.",
		"The campaign's original story remains untouched; this is an optional connected-world chapter."
	])

func _build_level() -> void:
	# A continuous, authored route. Each zone has two height layers, a safe camp and a shortcut.
	var floors := [Vector2(0, 1850), Vector2(1850, 3700), Vector2(3700, 5550)]
	for i in range(3):
		_add_platform(floors[i].x, 620, floors[i].y - floors[i].x, 160)
	# District: broken roofs, low canal bridge, and a safe landing over the gap.
	for p in [[270, 530, 190], [560, 465, 170], [850, 525, 160], [1080, 470, 210], [1390, 515, 175], [1650, 455, 125]]:
		_add_platform(p[0], p[1], p[2], 24)
	_add_platform(600, 710, 280, 22)
	_add_platform(1310, 705, 210, 22)
	# Paperwood: giant paper roots form a broad climb with alternate low and high routes.
	for p in [[2010, 535, 175], [2290, 465, 180], [2550, 395, 205], [2870, 460, 190], [3150, 520, 180], [3440, 450, 200]]:
		_add_platform(p[0], p[1], p[2], 24)
	_add_platform(2260, 710, 240, 20)
	_add_platform(3050, 710, 280, 20)
	# Lantern Veil: suspended stones, a long ferry-like bridge and the reunion platform.
	for p in [[3830, 535, 170], [4090, 465, 155], [4350, 390, 200], [4680, 455, 180], [4960, 515, 200], [5250, 490, 280]]:
		_add_platform(p[0], p[1], p[2], 24)
	_add_platform(4050, 710, 235, 20)
	_add_platform(4810, 710, 260, 20)
	# Camps are also checkpoints, not loading screens.
	for x in [140, 1860, 3710]:
		_add_platform(x, 614, 50, 6, Color("f3d49b"))
	for i in range(6):
		var home := Vector2(ENEMY_STARTS[i].x, 620.0)
		enemies.append({"home": home, "pos": home, "dir": 1.0 if i % 2 == 0 else -1.0, "hp": 1, "stun": 0.0, "alive": true, "phase": float(i)})
	for i in range(3):
		pickups.append({"pos": ECHO_POINTS[i], "taken": echoes[i], "index": i})
	queue_redraw()

func _add_platform(x: float, y: float, w: float, h: float, color := Color("45434f")) -> void:
	var body := StaticBody2D.new()
	body.position = Vector2(x + w * 0.5, y + h * 0.5)
	body.collision_layer = 1
	var shape := CollisionShape2D.new()
	var rect := RectangleShape2D.new()
	rect.size = Vector2(w, h)
	shape.shape = rect
	body.add_child(shape)
	add_child(body)
	body.set_meta("platform_color", color)

func _build_player() -> void:
	player = CharacterBody2D.new()
	player.name = "Blue"
	player.position = checkpoint if has_progress else Vector2(120.0, 500.0)
	player.collision_layer = 2
	player.collision_mask = 1
	var shape := CollisionShape2D.new()
	var capsule := CapsuleShape2D.new()
	capsule.radius = 11.0
	capsule.height = 48.0
	shape.shape = capsule
	shape.position = Vector2(0, -24)
	player.add_child(shape)
	player.set_script(PlayerScript)
	player.attack_started.connect(_on_attack_started)
	player.fell.connect(_on_player_fell)
	add_child(player)
	camera = Camera2D.new()
	camera.position = Vector2(0, -145)
	camera.position_smoothing_enabled = true
	camera.position_smoothing_speed = 5.5
	camera.limit_left = 0
	camera.limit_right = 5550
	camera.limit_top = 0
	camera.limit_bottom = 780
	player.add_child(camera)
	player.velocity = Vector2.ZERO
	player.max_health = 5
	player.health = 5

func _build_ui() -> void:
	ui = CanvasLayer.new()
	add_child(ui)
	var hud := PanelContainer.new()
	hud.position = Vector2(28, 24)
	hud.custom_minimum_size = Vector2(360, 94)
	hud.add_theme_stylebox_override("panel", _panel_style(Color("171723d9"), Color("aa8c63")))
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 4)
	hud.add_child(column)
	world_label = _label("DROWNED DISTRICT", 15, Color("f2cb91"))
	status_label = _label("♥ ♥ ♥ ♥ ♥     ECHOES  0 / 3", 19, Color("f5efe0"))
	objective_label = _label("Find the three lost echoes", 16, Color("aee5df"))
	column.add_child(world_label)
	column.add_child(status_label)
	column.add_child(objective_label)
	ui.add_child(hud)
	var controls := _label("A / D move   ·   Space jump   ·   Shift dash   ·   K strike   ·   L parry   ·   E interact", 15, Color("ded4d3"))
	controls.anchor_left = 0.5
	controls.anchor_right = 0.5
	controls.offset_left = -465
	controls.offset_right = 465
	controls.offset_top = 674
	controls.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ui.add_child(controls)
	dialogue_panel = PanelContainer.new()
	dialogue_panel.anchor_left = 0.5
	dialogue_panel.anchor_right = 0.5
	dialogue_panel.anchor_top = 1.0
	dialogue_panel.anchor_bottom = 1.0
	dialogue_panel.offset_left = -480
	dialogue_panel.offset_right = 480
	dialogue_panel.offset_top = -156
	dialogue_panel.offset_bottom = -48
	dialogue_panel.add_theme_stylebox_override("panel", _panel_style(Color("171521f2"), Color("c49b73")))
	dialogue_label = _label("", 20, Color("fff0dc"))
	dialogue_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	dialogue_panel.add_child(dialogue_label)
	dialogue_panel.hide()
	ui.add_child(dialogue_panel)

func _label(text_value: String, size: int, color: Color) -> Label:
	var label := Label.new()
	label.text = text_value
	label.add_theme_font_size_override("font_size", size)
	label.add_theme_color_override("font_color", color)
	return label

func _panel_style(bg: Color, border: Color) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = bg
	style.border_color = border
	style.set_border_width_all(2)
	style.set_corner_radius_all(7)
	style.content_margin_left = 18
	style.content_margin_right = 18
	style.content_margin_top = 12
	style.content_margin_bottom = 12
	return style

func _process(delta: float) -> void:
	time += delta
	title_time = maxf(0.0, title_time - delta)
	attack_burst = maxf(0.0, attack_burst - delta)
	_update_world_state(delta)
	queue_redraw()

func _physics_process(delta: float) -> void:
	if dialogue_open:
		if Input.is_action_just_pressed("interact") or Input.is_action_just_pressed("jump"):
			_advance_dialogue()
		return
	if Input.is_action_just_pressed("interact"):
		_interact()
	_update_enemies(delta)
	_update_pickups()
	_update_checkpoint()
	_update_hud()

func _update_world_state(delta: float) -> void:
	if not is_instance_valid(player):
		return
	var zone := _zone_at(player.global_position.x)
	world_label.text = ZONES[zone].name.to_upper()
	queue_redraw()

func _zone_at(x: float) -> int:
	if x < WORLD_ENDS[1]: return 0
	if x < WORLD_ENDS[2]: return 1
	return 2

func _update_enemies(delta: float) -> void:
	for e in enemies:
		if not e.alive:
			continue
		e.stun = maxf(0.0, e.stun - delta)
		if e.stun <= 0.0:
			e.pos.x += e.dir * 48.0 * delta
			if absf(e.pos.x - e.home.x) > 92.0:
				e.dir *= -1.0
		if attack_burst > 0.0 and absf(e.pos.x - player.global_position.x) < 82.0 and absf(e.pos.y - player.global_position.y) < 65.0 and signf(e.pos.x - player.global_position.x) == player.facing:
			e.hp -= 1
			e.stun = 0.38
			attack_burst = 0.0
			if e.hp <= 0:
				e.alive = false
				player.shards += 1
				status_label.text = _health_text() + "     INK  " + str(player.shards)
		if e.stun <= 0.0 and player.invulnerable <= 0.0 and absf(e.pos.x - player.global_position.x) < 30.0 and absf(e.pos.y - player.global_position.y) < 45.0:
			if player.parry_time > 0.0:
				player.take_hit(e.pos.x)
				e.stun = 0.8
				e.dir = signf(e.pos.x - player.global_position.x)
			else:
				var defeated := player.take_hit(e.pos.x)
				if defeated:
					_respawn()

func _update_pickups() -> void:
	for item in pickups:
		if item.taken:
			continue
		if player.global_position.distance_to(item.pos) < 40.0:
			item.taken = true
			echoes[item.index] = true
			player.shards += 1
			_save_progress()
			_start_dialogue([[
				"An echo of the old story: Pink, I can hear you. Keep going.",
				"The page folds into the map. The path to the next world opens."
			][0 if item.index == 0 else 1]])
			if echoes.all(func(v): return v):
				objective_label.text = "All echoes found · Follow the lanterns to Pink"

func _update_checkpoint() -> void:
	for x in [140.0, 1860.0, 3710.0]:
		if absf(player.global_position.x - x) < 42.0 and absf(player.global_position.y - 580.0) < 85.0:
			if checkpoint.x != x:
				checkpoint = Vector2(x, 520.0)
				_save_progress()
			player.heal_full()

func _update_hud() -> void:
	status_label.text = _health_text() + "     ECHOES  " + str(echoes.count(true)) + " / 3"
	var x := player.global_position.x
	if rescued:
		objective_label.text = "Pink is safe · Explore the connected worlds"
	elif echoes.count(true) < 3:
		objective_label.text = "Find the three lost echoes"
	elif x < 5100.0:
		objective_label.text = "Follow the lantern path · Find Pink"
	else:
		objective_label.text = "E to speak with Pink"

func _health_text() -> String:
	var s := ""
	for i in range(player.max_health):
		s += "♥ " if i < player.health else "· "
	return s.strip_edges()

func _on_attack_started() -> void:
	attack_burst = 0.12

func _on_player_fell() -> void:
	player.global_position = checkpoint
	player.velocity = Vector2.ZERO
	player.health = maxi(1, player.health - 1)

func _respawn() -> void:
	player.global_position = checkpoint
	player.velocity = Vector2.ZERO
	player.health = player.max_health
	player.invulnerable = 1.3

func _interact() -> void:
	if player.global_position.distance_to(Vector2(5300, 490)) < 105.0:
		if echoes.count(true) < 3:
			_start_dialogue(["Pink: The pages are still scattered.", "Blue: I'll bring them back. Stay here; this path is safe."])
		elif not rescued:
			rescued = true
			_save_progress()
			_start_dialogue(["Blue: Pink!", "Pink: You came all this way through the old places.", "Blue: Every step, every time. I'm not leaving you alone again.", "Together, they watch the lanterns come on across the connected worlds."])
		else:
			_start_dialogue(["Pink: The worlds are still here whenever you want to explore."])
		return
	var near_camp := false
	for x in [140.0, 1860.0, 3710.0]:
		if absf(player.global_position.x - x) < 54.0:
			checkpoint = Vector2(x, 520.0)
			player.heal_full()
			_save_progress()
			_start_dialogue(["A folded paper lantern hums. Your light and health are restored."])
			near_camp = true
			break
	if not near_camp:
		_start_dialogue(["The three worlds connect without a loading gate. Find the floating pages and follow their light."])

func _start_dialogue(lines: Array[String]) -> void:
	dialogue_lines = lines
	dialogue_index = 0
	dialogue_open = true
	player.set_physics_process(false)
	dialogue_panel.show()
	_show_dialogue_line()

func _load_progress() -> void:
	if not FileAccess.file_exists("user://threadways_save.json"):
		return
	var file := FileAccess.open("user://threadways_save.json", FileAccess.READ)
	if file == null:
		return
	var data: Variant = JSON.parse_string(file.get_as_text())
	if typeof(data) != TYPE_DICTIONARY:
		return
	var loaded: Dictionary = data
	var saved_echoes: Array = loaded.get("echoes", [false, false, false])
	if saved_echoes.size() == 3:
		echoes = [bool(saved_echoes[0]), bool(saved_echoes[1]), bool(saved_echoes[2])]
	var point: Array = loaded.get("checkpoint", [120.0, 520.0])
	if point.size() == 2:
		checkpoint = Vector2(float(point[0]), float(point[1]))
	rescued = bool(loaded.get("rescued", false))
	has_progress = true

func _save_progress() -> void:
	var data := {"echoes": echoes, "checkpoint": [checkpoint.x, checkpoint.y], "rescued": rescued}
	var file := FileAccess.open("user://threadways_save.json", FileAccess.WRITE)
	if file != null:
		file.store_string(JSON.stringify(data))

func _show_dialogue_line() -> void:
	dialogue_label.text = dialogue_lines[dialogue_index] + "\n\nE / Space  ·  Continue"

func _advance_dialogue() -> void:
	dialogue_index += 1
	if dialogue_index >= dialogue_lines.size():
		dialogue_open = false
		player.set_physics_process(true)
		dialogue_panel.hide()
	else:
		_show_dialogue_line()

func _draw() -> void:
	if not is_instance_valid(player):
		return
	var view := Rect2(player.global_position.x - 850.0, 0.0, 1700.0, 800.0)
	for i in range(3):
		var zone_x := WORLD_ENDS[i]
		var zone_w := WORLD_ENDS[i + 1] - zone_x
		var zone := ZONES[i]
		draw_rect(Rect2(zone_x, 0, zone_w, 800), zone.sky)
		_draw_sky_details(zone_x, zone_w, i, zone)
		_draw_far_city(zone_x, zone_w, i, zone)
		_draw_near_shapes(zone_x, zone_w, i, zone)
		_draw_floor(zone_x, zone_w, zone, i)
	# Bridge sigils mark seamless world crossings.
	for x in [1850.0, 3700.0]:
		_draw_gate(x, _zone_at(x - 2))
	for item in pickups:
		if not item.taken:
			var p: Vector2 = item.pos
			var pulse := 1.0 + sinf(time * 3.2 + float(item.index)) * 0.12
			draw_circle(p, 30.0 * pulse, Color(0.35, 0.8, 0.82, 0.09))
			draw_colored_polygon(PackedVector2Array([p + Vector2(0,-16*pulse), p + Vector2(12,0), p + Vector2(0,16*pulse), p + Vector2(-12,0)]), Color("c9fff1"))
			draw_circle(p, 4, Color("fff1bf"))
	for e in enemies:
		if e.alive:
			_draw_enemy(e)
	_draw_pink()
	_draw_camps()
	if title_time > 0.0:
		var alpha := clampf(title_time / 1.2, 0.0, 1.0)
		draw_string(ThemeDB.fallback_font, Vector2(player.global_position.x - 210, 180), "THREADWAYS", HORIZONTAL_ALIGNMENT_LEFT, -1, 35, Color(0.96, 0.82, 0.6, alpha))
		draw_string(ThemeDB.fallback_font, Vector2(player.global_position.x - 208, 211), "A connected-world memory chapter", HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color(0.82, 0.8, 0.83, alpha))

func _draw_sky_details(x: float, w: float, idx: int, zone: Dictionary) -> void:
	# Distant moon / paper sun / lantern constellation give each world a readable horizon.
	var cx := x + w * (0.69 if idx == 0 else 0.75)
	var cy := 120.0 if idx != 1 else 155.0
	if idx == 0:
		draw_circle(Vector2(cx, cy), 48, Color("b3d6d2"))
		draw_circle(Vector2(cx + 14, cy - 10), 43, zone.sky)
	elif idx == 1:
		draw_circle(Vector2(cx, cy), 35, Color("f0d6a5"))
	else:
		for j in range(8):
			var star := Vector2(x + 170 + float(j) * 211, 80 + fposmod(float(j * 71), 180.0))
			draw_circle(star, 2.0 + float(j % 3), Color(0.98, 0.78, 0.58, 0.62))
	# Slow layered mist bands.
	for j in range(4):
		var base := x + float(j) * (w / 3.0)
		var offset := fposmod(time * (6.0 + float(idx * 2)) + float(j * 140), w)
		draw_rect(Rect2(base + offset - w, 335 + j * 34, w * 0.42, 16 + j * 3), Color(zone.mist, 0.15 + float(j) * 0.025))

func _draw_far_city(x: float, w: float, idx: int, zone: Dictionary) -> void:
	var unit := 90.0
	var count := int(ceil(w / unit)) + 1
	for n in range(count):
		var bx := x + float(n) * unit
		var h := 120.0 + fposmod(float(n * 73 + idx * 41), 170.0)
		draw_rect(Rect2(bx, 560.0 - h, 64.0 + fposmod(float(n * 19), 28.0), h), zone.far)
		if idx == 0:
			draw_rect(Rect2(bx + 19, 568 - h, 8, 18), Color(0.55, 0.77, 0.72, 0.28))
		elif idx == 1:
			# Cut paper leaves and forked trunks.
			draw_line(Vector2(bx + 28, 560), Vector2(bx + 30, 560 - h - 26), zone.far.lightened(0.13), 8.0, true)
			draw_circle(Vector2(bx + 27, 560 - h), 25, zone.far.lightened(0.08))
		else:
			draw_circle(Vector2(bx + 30, 560 - h - 12), 4, Color(0.97, 0.71, 0.5, 0.62))

func _draw_near_shapes(x: float, w: float, idx: int, zone: Dictionary) -> void:
	for n in range(int(w / 150.0) + 1):
		var bx := x + float(n) * 150.0
		var h := 55.0 + fposmod(float(n * 37 + idx * 19), 88.0)
		draw_colored_polygon(PackedVector2Array([Vector2(bx - 30, 620), Vector2(bx + 52, 620 - h), Vector2(bx + 118, 620)]), zone.near)
		if idx == 0:
			# Broken window marks.
			draw_line(Vector2(bx + 52, 620 - h + 18), Vector2(bx + 52, 620 - h + 37), zone.accent.darkened(0.32), 2)
		elif idx == 1:
			draw_line(Vector2(bx + 51, 620 - h + 6), Vector2(bx + 40, 620 - h - 30), zone.near.lightened(0.12), 5)
		else:
			draw_circle(Vector2(bx + 54, 620 - h + 9), 3, Color("ffd19e"))

func _draw_floor(x: float, w: float, zone: Dictionary, idx: int) -> void:
	draw_rect(Rect2(x, 620, w, 180), Color("242330"))
	draw_rect(Rect2(x, 620, w, 8), zone.accent)
	for n in range(int(w / 64.0) + 1):
		var px := x + float(n) * 64
		draw_line(Vector2(px, 632), Vector2(px + 42, 632), zone.near.lightened(0.12), 2)
		if n % 3 == 0:
			draw_circle(Vector2(px + 16, 673 + float((n * 29) % 60)), 2.0, Color(zone.accent, 0.35))
	# Draw authored platforms by reading the floor and route shapes from the static data.
	for p in _platforms_for_zone(idx):
		var r := Rect2(p.x, p.y, p.w, p.h)
		draw_rect(r, zone.near.lightened(0.08))
		draw_rect(Rect2(r.position, Vector2(r.size.x, 4)), zone.accent)
		draw_line(Vector2(r.position.x + 5, r.position.y + 8), Vector2(r.end.x - 5, r.position.y + 8), Color(0.9, 0.85, 0.78, 0.18), 1.0)
	# The far underside glows above the void so a missed jump is still readable.
	if idx == 0:
		draw_rect(Rect2(x + 560, 716, 320, 4), Color(0.28, 0.63, 0.72, 0.5))
		draw_rect(Rect2(x + 1310, 716, 215, 4), Color(0.28, 0.63, 0.72, 0.5))

func _platforms_for_zone(idx: int) -> Array[Dictionary]:
	var all := [
		[[270,530,190],[560,465,170],[850,525,160],[1080,470,210],[1390,515,175],[1650,455,125],[600,710,280],[1310,705,210]],
		[[2010,535,175],[2290,465,180],[2550,395,205],[2870,460,190],[3150,520,180],[3440,450,200],[2260,710,240],[3050,710,280]],
		[[3830,535,170],[4090,465,155],[4350,390,200],[4680,455,180],[4960,515,200],[5250,490,280],[4050,710,235],[4810,710,260]]
	]
	var out: Array[Dictionary] = []
	for p in all[idx]:
		out.append({"x":float(p[0]), "y":float(p[1]), "w":float(p[2]), "h":24.0 if p[1] < 620 else 20.0})
	return out

func _draw_gate(x: float, zone_idx: int) -> void:
	var glow := ZONES[zone_idx].accent
	draw_rect(Rect2(x - 18, 434, 36, 186), Color(glow, 0.1))
	draw_line(Vector2(x - 12, 620), Vector2(x - 12, 454), Color(glow, 0.75), 3)
	draw_line(Vector2(x + 12, 620), Vector2(x + 12, 454), Color(glow, 0.75), 3)
	draw_arc(Vector2(x, 456), 12, PI, TAU, 18, Color(glow, 0.8), 3)
	draw_circle(Vector2(x, 470), 4 + sinf(time * 2) * 1.4, Color("fff0cc"))

func _draw_enemy(e: Dictionary) -> void:
	var p: Vector2 = e.pos
	var faded := float(e.stun) > 0.0
	var body := Color("e39b76") if not faded else Color("bcdfd3")
	draw_circle(Vector2(p.x, p.y - 10), 16, Color(0.1, 0.08, 0.12, 0.22))
	draw_circle(Vector2(p.x, p.y - 25), 12, body)
	draw_line(Vector2(p.x, p.y - 15), Vector2(p.x, p.y + 2), Color("181722"), 4, true)
	draw_line(Vector2(p.x, p.y - 9), Vector2(p.x + 10 * e.dir, p.y - 1), Color("181722"), 3, true)
	draw_line(Vector2(p.x, p.y + 1), Vector2(p.x - 6, p.y + 11), Color("181722"), 3, true)
	draw_line(Vector2(p.x, p.y + 1), Vector2(p.x + 7, p.y + 11), Color("181722"), 3, true)
	draw_circle(Vector2(p.x + 4 * e.dir, p.y - 27), 2, Color("fff0cc"))

func _draw_pink() -> void:
	var p := Vector2(5300, 490)
	draw_circle(p + Vector2(0, 12), 40, Color(0.92, 0.42, 0.75, 0.1))
	draw_circle(p + Vector2(0, -38), 13, Color("241926"))
	draw_circle(p + Vector2(4, -41), 2, Color("fff0cc"))
	draw_line(p + Vector2(0, -25), p + Vector2(0, 7), Color("241926"), 6, true)
	draw_line(p + Vector2(0, -14), p + Vector2(-13, -5), Color("241926"), 4, true)
	draw_line(p + Vector2(0, -14), p + Vector2(14, -6), Color("241926"), 4, true)
	draw_line(p + Vector2(0, 6), p + Vector2(-7, 23), Color("241926"), 5, true)
	draw_line(p + Vector2(0, 6), p + Vector2(7, 23), Color("241926"), 5, true)
	draw_colored_polygon(PackedVector2Array([p + Vector2(-3,-23),p + Vector2(13,-32),p + Vector2(38,-38+sinf(time*3)*3),p + Vector2(19,-19)]),Color("ef7bc9"))
	draw_arc(p + Vector2(0, -8), 58, PI, TAU, 24, Color("f1bd8f"), 2.0)
	if not rescued:
		draw_string(ThemeDB.fallback_font, p + Vector2(-40, -86), "PINK", HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color("ffe4c3"))

func _draw_camps() -> void:
	for x in [140.0, 1860.0, 3710.0]:
		var pulse := 1.0 + sinf(time * 2.8 + x) * 0.1
		draw_circle(Vector2(x, 594), 27 * pulse, Color(0.94, 0.7, 0.43, 0.12))
		draw_colored_polygon(PackedVector2Array([Vector2(x, 574), Vector2(x + 13, 602), Vector2(x, 594), Vector2(x - 13, 602)]), Color("f1c28b"))
		draw_line(Vector2(x - 21, 614), Vector2(x + 21, 614), Color("f1c28b"), 2)



