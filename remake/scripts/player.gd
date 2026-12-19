extends CharacterBody2D

signal attack_started
signal parry_started
signal fell

const RUN_SPEED := 285.0
const ACCEL := 1850.0
const FRICTION := 2200.0
const GRAVITY := 1450.0
const JUMP_SPEED := -535.0

var facing := 1.0
var dash_time := 0.0
var dash_ready := true
var attack_time := 0.0
var parry_time := 0.0
var invulnerable := 0.0
var health := 5
var max_health := 5
var shards := 0
var attack_cooldown := 0.0
var parry_cooldown := 0.0
var coyote := 0.0
var jump_buffer := 0.0
var hurt_flash := 0.0

func _physics_process(delta: float) -> void:
	attack_cooldown = maxf(0.0, attack_cooldown - delta)
	parry_cooldown = maxf(0.0, parry_cooldown - delta)
	attack_time = maxf(0.0, attack_time - delta)
	parry_time = maxf(0.0, parry_time - delta)
	invulnerable = maxf(0.0, invulnerable - delta)
	hurt_flash = maxf(0.0, hurt_flash - delta)
	jump_buffer = maxf(0.0, jump_buffer - delta)
	dash_time = maxf(0.0, dash_time - delta)
	if is_on_floor():
		coyote = 0.12
		dash_ready = true
	else:
		coyote = maxf(0.0, coyote - delta)
		velocity.y += GRAVITY * delta
	if Input.is_action_just_pressed("jump"):
		jump_buffer = 0.13
	var axis := Input.get_axis("move_left", "move_right")
	if axis != 0.0:
		facing = signf(axis)
	if Input.is_action_just_pressed("dash") and dash_ready:
		dash_ready = false
		dash_time = 0.19
		velocity = Vector2(facing * 690.0, -25.0)
	if Input.is_action_just_pressed("attack") and attack_cooldown <= 0.0:
		attack_time = 0.19
		attack_cooldown = 0.29
		attack_started.emit()
	if Input.is_action_just_pressed("parry") and parry_cooldown <= 0.0:
		parry_time = 0.22
		parry_cooldown = 0.52
		parry_started.emit()
	if jump_buffer > 0.0 and coyote > 0.0:
		velocity.y = JUMP_SPEED
		jump_buffer = 0.0
		coyote = 0.0
	if dash_time <= 0.0:
		var target := axis * RUN_SPEED
		velocity.x = move_toward(velocity.x, target, (ACCEL if axis != 0.0 else FRICTION) * delta)
	move_and_slide()
	if global_position.y > 980.0:
		fell.emit()
		global_position.y = 979.0
		velocity = Vector2.ZERO
	queue_redraw()

func take_hit(from_x: float) -> bool:
	if invulnerable > 0.0:
		return false
	if parry_time > 0.0:
		velocity = Vector2(signf(global_position.x - from_x) * 430.0, -220.0)
		parry_time = 0.0
		return true
	health -= 1
	invulnerable = 1.0
	hurt_flash = 0.24
	velocity = Vector2(signf(global_position.x - from_x) * 300.0, -250.0)
	return health <= 0

func heal_full() -> void:
	health = max_health
	invulnerable = 0.9

func _draw() -> void:
	var flicker := invulnerable > 0.0 and int(Time.get_ticks_msec() / 70) % 2 == 0
	if flicker:
		return
	var ink := Color("11131d") if hurt_flash <= 0.0 else Color("f3b6c5")
	var scarf := Color("55cdd0")
	# A clear, hand-inked silhouette: round head, tapered limbs, and a wind-caught scarf.
	draw_circle(Vector2(0, -39), 13, ink)
	draw_circle(Vector2(4, -42), 2.1, Color("fff0d0"))
	draw_line(Vector2(0, -25), Vector2(1, 7), ink, 6.0, true)
	draw_line(Vector2(-1, -16), Vector2(-14, -4), ink, 4.0, true)
	draw_line(Vector2(2, -15), Vector2(14, -8), ink, 4.0, true)
	var stride := sinf(Time.get_ticks_msec() * 0.015) * 7.0 if absf(velocity.x) > 20.0 and is_on_floor() else 0.0
	draw_line(Vector2(1, 5), Vector2(-7 + stride, 23), ink, 5.0, true)
	draw_line(Vector2(1, 5), Vector2(8 - stride, 23), ink, 5.0, true)
	draw_colored_polygon(PackedVector2Array([Vector2(-4, -24), Vector2(-17 * facing, -32), Vector2(-46 * facing, -38 + sinf(Time.get_ticks_msec() * 0.01) * 4), Vector2(-23 * facing, -20)]), scarf)
	if attack_time > 0.0:
		draw_arc(Vector2(facing * 27, -13), 32, -1.05 if facing > 0 else 2.1, 1.05 if facing > 0 else 4.18, 12, Color("fff0cc"), 4.0, true)
	if parry_time > 0.0:
		draw_arc(Vector2.ZERO, 44, -1.2, 1.2, 16, Color("93eddf"), 3.0, true)


