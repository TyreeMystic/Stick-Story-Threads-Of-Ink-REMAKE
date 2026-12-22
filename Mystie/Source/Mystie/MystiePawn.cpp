#include "MystiePawn.h"
#include "MystieAnim.h"
#include "Animation/AnimSequence.h"
#include "Camera/CameraComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/SkeletalMeshComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/SkeletalMesh.h"
#include "Engine/StaticMesh.h"
#include "Engine/Texture.h"
#include "GameFramework/PlayerController.h"
#include "InputCoreTypes.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "ProceduralMeshComponent.h"

using Mystie::FGame;

AMystieGameMode::AMystieGameMode()
{
	DefaultPawnClass = AMystiePawn::StaticClass();
	HUDClass = AMystieHUD::StaticClass();
}

AMystiePawn::AMystiePawn()
{
	PrimaryActorTick.bCanEverTick = true;
	AutoPossessPlayer = EAutoReceiveInput::Player0;
	RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	Camera = CreateDefaultSubobject<UCameraComponent>(TEXT("Camera"));
	Camera->SetupAttachment(RootComponent);
	Camera->SetUsingAbsoluteLocation(true);
	Camera->SetUsingAbsoluteRotation(true);
	Camera->bUsePawnControlRotation = false;
	Camera->FieldOfView = 82.f;
	FPostProcessSettings& P = Camera->PostProcessSettings;         // a steady exposure, so the night stays night
	P.bOverride_AutoExposureMethod = true; P.AutoExposureMethod = AEM_Manual;
	P.bOverride_AutoExposureApplyPhysicalCameraExposure = true; P.AutoExposureApplyPhysicalCameraExposure = false;
	P.bOverride_AutoExposureBias = true; P.AutoExposureBias = .5f;
	P.bOverride_BloomIntensity = true; P.BloomIntensity = .9f;
	P.bOverride_VignetteIntensity = true; P.VignetteIntensity = .5f;
	P.bOverride_MotionBlurAmount = true; P.MotionBlurAmount = 0.f;
	Town = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Town"));
	Sky = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Sky"));
	Effects = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("Effects"));
	for (UPrimitiveComponent* C : { static_cast<UPrimitiveComponent*>(Town), static_cast<UPrimitiveComponent*>(Sky), static_cast<UPrimitiveComponent*>(Effects) })
	{
		C->SetupAttachment(RootComponent);
		C->SetUsingAbsoluteLocation(true);
		C->SetUsingAbsoluteRotation(true);
		C->SetUsingAbsoluteScale(true);
		C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	}
	Sky->SetCastShadow(false);
	Effects->SetCastShadow(false);
}

UTexture* AMystiePawn::Picture(FName Name)
{
	if (const TObjectPtr<UTexture>* Found = Pictures.Find(Name)) return *Found;
	UTexture* T = LoadObject<UTexture>(nullptr, *FString::Printf(TEXT("/Game/Mystie/Textures/%s.%s"), *Name.ToString(), *Name.ToString()));
	Pictures.Add(Name, T);
	return T;
}

bool AMystiePawn::MakeBody(FMystieBody& Body, const TCHAR* Who, const TArray<FName>& Moves)
{
	USkeletalMesh* Model = LoadObject<USkeletalMesh>(nullptr, *FString::Printf(TEXT("/Game/Mystie/%s/%s.%s"), Who, Who, Who));
	if (!Model) return false;
	Body.Mesh = NewObject<USkeletalMeshComponent>(this);
	Body.Mesh->SetupAttachment(RootComponent);
	Body.Mesh->SetUsingAbsoluteLocation(true);
	Body.Mesh->SetUsingAbsoluteRotation(true);
	Body.Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	Body.Mesh->SetSkeletalMeshAsset(Model);
	Body.Mesh->SetAnimationMode(EAnimationMode::AnimationBlueprint);
	Body.Mesh->SetAnimInstanceClass(UMystieAnim::StaticClass());
	Body.Mesh->VisibilityBasedAnimTickOption = EVisibilityBasedAnimTickOption::AlwaysTickPoseAndRefreshBones;
	Body.Mesh->SetBoundsScale(3.f);
	Body.Mesh->RegisterComponent();
	for (const FName& Move : Moves)
	{
		const FString Name = FString::Printf(TEXT("%s_%s"), Who, *Move.ToString());
		UAnimSequence* A = LoadObject<UAnimSequence>(nullptr, *FString::Printf(TEXT("/Game/Mystie/%s/%s.%s"), Who, *Name, *Name));
		if (!A) { UE_LOG(LogTemp, Error, TEXT("Mystie: the move %s is missing"), *Name); return false; }
		Body.Moves.Add(A);
	}
	const TArray<FName> Slots = Body.Mesh->GetMaterialSlotNames();
	for (int32 i = 0; i < Body.Mesh->GetNumMaterials(); i++)
	{
		UMaterialInstanceDynamic* M = Body.Mesh->CreateAndSetMaterialInstanceDynamic(i);
		if (!M) continue;
		Body.Skins.Add(M);
		const FString Slot = Slots.IsValidIndex(i) ? Slots[i].ToString() : FString();
		if (Slot.Contains(TEXT("mystie_face")) || Slot.Contains(TEXT("guest_mask"))) Body.Face = M;
		if (Slot.Contains(TEXT("lan_gold"))) Body.Lantern = M;
	}
	return true;
}

void AMystiePawn::BeginPlay()
{
	Super::BeginPlay();
	for (float& A : SparkAge) A = 9.f;
	Game.Start();
	UStaticMesh* TownMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Game/Mystie/Town/Town.Town"));
	if (!TownMesh) return;                              // the HUD says what to do
	Town->SetStaticMesh(TownMesh);
	Sky->SetStaticMesh(LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere")));
	Sky->SetWorldScale3D(FVector(400.f));
	Sky->SetMaterial(0, LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Mystie/Materials/M_Sky.M_Sky")));

	for (int32 i = 0; i < Mystie::NumLamps; i++)
	{
		const Mystie::FLamp& L = Mystie::Lamps[i];
		UPointLightComponent* P = NewObject<UPointLightComponent>(this);
		P->SetupAttachment(RootComponent);
		P->SetUsingAbsoluteLocation(true);
		P->SetMobility(EComponentMobility::Movable);
		P->SetIntensityUnits(ELightUnits::Candelas);
		P->SetIntensity(L.Power * .48f);
		P->SetLightColor(FLinearColor(L.R, L.G, L.B));
		P->SetAttenuationRadius(L.Power > 12.f ? 1500.f : 700.f);
		P->SetSourceRadius(6.f);
		P->SetCastShadows(false);
		P->SetWorldLocation(FVector(L.X, L.Y, L.Z));
		P->RegisterComponent();
	}
	UDirectionalLightComponent* Moon = NewObject<UDirectionalLightComponent>(this);
	Moon->SetupAttachment(RootComponent);
	Moon->SetUsingAbsoluteRotation(true);
	Moon->SetMobility(EComponentMobility::Movable);
	Moon->SetIntensity(.30f);
	Moon->SetLightColor(FLinearColor(.5f, .66f, 1.f));
	Moon->SetWorldRotation(FVector(900, 1500, -1700).Rotation());
	Moon->RegisterComponent();
	UExponentialHeightFogComponent* Fog = NewObject<UExponentialHeightFogComponent>(this);
	Fog->SetupAttachment(RootComponent);
	Fog->SetUsingAbsoluteLocation(true);
	Fog->SetFogDensity(.035f);
	Fog->SetFogHeightFalloff(.35f);
	Fog->SetFogInscatteringColor(FLinearColor(.024f, .054f, .132f));
	Fog->SetFogCutoffDistance(15000.f);
	Fog->RegisterComponent();

	bool bOk = MakeBody(Hero, TEXT("Mystie"), { TEXT("idle"), TEXT("run"), TEXT("attack"), TEXT("dodge"), TEXT("hurt"), TEXT("die") });
	Guests.SetNum(FGame::MaxGuests);
	for (FMystieBody& G : Guests)
	{
		bOk = MakeBody(G, TEXT("Guest"), { TEXT("idle"), TEXT("walk"), TEXT("attack"), TEXT("hurt"), TEXT("die") }) && bOk;
		if (!bOk) break;
		G.Star = NewObject<UPointLightComponent>(this);
		G.Star->SetupAttachment(G.Mesh, TEXT("lure"));
		G.Star->SetMobility(EComponentMobility::Movable);
		G.Star->SetIntensityUnits(ELightUnits::Candelas);
		G.Star->SetAttenuationRadius(500.f);
		G.Star->SetCastShadows(false);
		G.Star->RegisterComponent();
	}
	if (!bOk) return;

	// where the hilt and the tip sit inside the sword's bone
	const FReferenceSkeleton& Bones = Hero.Mesh->GetSkeletalMeshAsset()->GetRefSkeleton();
	FTransform Sword = FTransform::Identity;
	for (int32 b = Bones.FindBoneIndex(TEXT("sword_hard")); b != INDEX_NONE; b = Bones.GetParentIndex(b)) Sword = Sword * Bones.GetRefBonePose()[b];
	const auto InBone = [&Sword](const float* P) { return Sword.InverseTransformPosition(Sword.GetLocation() + FVector(P[0], P[1], P[2])); };
	BladeHilt = InBone(Mystie::Blade[0]);
	BladeTip = InBone(Mystie::Blade[1]);

	if (APlayerController* PC = Cast<APlayerController>(GetController()))
	{
		PC->SetInputMode(FInputModeGameOnly());
		PC->bShowMouseCursor = false;
	}
	bReady = true;
}

Mystie::FInput AMystiePawn::ReadHands(float DeltaSeconds) const
{
	Mystie::FInput In;
	const APlayerController* PC = Cast<APlayerController>(GetController());
	if (!PC) return In;
	const auto Down = [PC](const FKey& K) { return PC->IsInputKeyDown(K); };
	const auto Stick = [PC](const FKey& K) { const float V = PC->GetInputAnalogKeyState(K); return FMath::Abs(V) < .16f ? 0.f : V; };
	In.MoveX = (Down(EKeys::D) ? 1.f : 0.f) - (Down(EKeys::A) ? 1.f : 0.f) + Stick(EKeys::Gamepad_LeftX);
	In.MoveY = (Down(EKeys::W) ? 1.f : 0.f) - (Down(EKeys::S) ? 1.f : 0.f) + Stick(EKeys::Gamepad_LeftY);
	float MouseX = 0.f, MouseY = 0.f;
	PC->GetInputMouseDelta(MouseX, MouseY);
	In.LookX = MouseX * .045f + Stick(EKeys::Gamepad_RightX) * 2.9f * DeltaSeconds;
	In.LookY = MouseY * .036f + Stick(EKeys::Gamepad_RightY) * 1.9f * DeltaSeconds;
	if (Down(EKeys::LeftMouseButton) || Down(EKeys::J) || Down(EKeys::Gamepad_FaceButton_Left) || Down(EKeys::Gamepad_RightTrigger)) In.Down |= Mystie::B_Attack;
	if (Down(EKeys::SpaceBar) || Down(EKeys::LeftShift) || Down(EKeys::RightMouseButton) || Down(EKeys::Gamepad_FaceButton_Bottom) || Down(EKeys::Gamepad_FaceButton_Right)) In.Down |= Mystie::B_Dodge;
	if (Down(EKeys::E) || Down(EKeys::F) || Down(EKeys::Gamepad_FaceButton_Top) || Down(EKeys::Gamepad_LeftShoulder)) In.Down |= Mystie::B_Sword;
	if (Down(EKeys::Q) || Down(EKeys::MiddleMouseButton) || Down(EKeys::Gamepad_RightThumbstick) || Down(EKeys::Gamepad_RightShoulder)) In.Down |= Mystie::B_Lock;
	if (Down(EKeys::R) || (Game.Clear && Down(EKeys::Gamepad_Special_Left))) In.Down |= Mystie::B_Restart;
	return In;
}

void AMystiePawn::Light(FMystieBody& Body, float DeltaSeconds) const
{
	// the drawn shading needs one main light: add up every lamp near by
	const FVector At = Body.Mesh->GetComponentLocation() + FVector(0, 0, 110);
	FVector Dir = FVector(.35, -.45, .8) * .06, Color(.03, .045, .08);
	for (int32 i = 0; i < Mystie::NumLamps; i++)
	{
		const Mystie::FLamp& L = Mystie::Lamps[i];
		const FVector D = FVector(L.X, L.Y, L.Z) - At;
		const double R = D.Size();
		if (R > 1300.) continue;
		const double K = L.Power * 6. / (39.5 * FMath::Square(FMath::Max(R / 100., 1.2))) * FMath::Min(1., (1300. - R) / 400.);
		Dir += D * (K / FMath::Max(R, 1.));
		Color += FVector(L.R, L.G, L.B) * K;
	}
	const double Top = Color.GetMax();
	Color *= FMath::Min(1., .85 / Top) * FMath::Max(1., .30 / Top);
	Dir = Dir.GetSafeNormal();
	Dir.Z = FMath::Max(Dir.Z, .25);
	const double Melt = Body.bLit ? FMath::Min(1., DeltaSeconds * 5.) : 1.;
	Body.bLit = true;
	Body.KeyDir = FMath::Lerp(Body.KeyDir, Dir.GetSafeNormal(), Melt).GetSafeNormal();
	Body.KeyColor = FMath::Lerp(Body.KeyColor, Color, Melt);
	for (UMaterialInstanceDynamic* M : Body.Skins)
	{
		M->SetVectorParameterValue(TEXT("KeyDir"), FLinearColor(Body.KeyDir));
		M->SetVectorParameterValue(TEXT("KeyColor"), FLinearColor(Body.KeyColor));
	}
}

void AMystiePawn::ShowBody(FMystieBody& Body, const Mystie::FActor& A, float DeltaSeconds)
{
	Body.Mesh->SetWorldLocationAndRotation(FVector(A.X, A.Y, A.Z), FRotator(0., FMath::RadiansToDegrees(A.Yaw), 0.));
	if (UMystieAnim* Anim = Cast<UMystieAnim>(Body.Mesh->GetAnimInstance()))
	{
		Anim->Now = Body.Moves[A.Clip];
		Anim->Before = Body.Moves[A.Prev];
		Anim->NowTime = A.T / 30.f;
		Anim->BeforeTime = A.PrevT / 30.f;
		Anim->Blend = A.Blend;
	}
	Light(Body, DeltaSeconds);
}

void AMystiePawn::Tick(float DeltaSeconds)
{
	Super::Tick(DeltaSeconds);
	if (!bReady) return;
	const float Dt = FMath::Min(DeltaSeconds, .1f);
	Mystie::FInput In = ReadHands(Dt);
	const int32 Steps = Dt > .04f ? 2 : 1;
	In.LookX /= Steps; In.LookY /= Steps;
	for (int32 i = 0; i < Steps; i++) Game.Step(Dt / Steps, In);
	const float Run = Game.Freeze > 0.f ? 0.f : Dt;
	Clock += Run;

	ShowBody(Hero, Game.Hero, Dt);
	Hero.Mesh->SetVisibility(!(Game.Safe > 0.f && Game.Hero.Clip != Mystie::M_Die && Game.Hero.Hp < 100.f && FMath::FloorToInt32(Clock * 18.f) % 3 == 0));
	if (Hero.Face)
	{
		const bool bShut = (Game.Hero.Clip == Mystie::M_Die && Game.Hero.T > 24.f) || (Game.Hero.Clip == Mystie::M_Hurt && Game.Hero.T < 8.f) || (Game.Hero.Clip == Mystie::M_Idle && FMath::Fmod(Clock, 4.3f) < .13f);
		Hero.Face->SetTextureParameterValue(TEXT("Map"), Picture(bShut ? TEXT("mystie_face_blink") : TEXT("mystie_face")));
	}
	for (int32 i = 0; i < Guests.Num(); i++)
	{
		FMystieBody& B = Guests[i];
		const Mystie::FActor& G = Game.Guest[i];
		ShowBody(B, G, Dt);
		if (B.Face) B.Face->SetTextureParameterValue(TEXT("Map"), Picture(G.Face == Mystie::Face_Angry ? TEXT("guest_mask_angry") : G.Face == Mystie::Face_Broken ? TEXT("guest_mask_broken") : TEXT("guest_mask")));
		if (B.Lantern) B.Lantern->SetTextureParameterValue(TEXT("Map"), Picture(G.Star == Mystie::Star_Out ? TEXT("guest_claw") : G.Star >= Mystie::Star_Red ? TEXT("lan_red") : TEXT("lan_gold")));
		B.Star->SetIntensity(G.Star == Mystie::Star_Out ? 0.f : G.Star == Mystie::Star_Fury ? 14.f + 8.f * FMath::Sin(Clock * 38.f) : G.Star == Mystie::Star_Red ? 12.f : 5.f);
		B.Star->SetLightColor(G.Star >= Mystie::Star_Red ? FLinearColor(1.f, .10f, .06f) : FLinearColor(1.f, .66f, .25f));
		if (G.Dead && !B.bWasDead)                        // the wishes it took fly out of the robe
		{
			static const FLinearColor Paper[4] = { FLinearColor(1.f, .7f, .25f), FLinearColor(1.f, .45f, .52f), FLinearColor(.35f, .77f, .7f), FLinearColor(1.f, .9f, .7f) };
			for (int32 k = 0; k < 22; k++) Bits.Add({ FVector(G.X, G.Y, G.Z + 60.f) + FVector(FMath::FRandRange(-30.f, 30.f), FMath::FRandRange(-30.f, 30.f), FMath::FRandRange(0.f, 130.f)), FVector(FMath::FRandRange(-35.f, 35.f), FMath::FRandRange(-35.f, 35.f), FMath::FRandRange(50.f, 140.f)), Paper[k % 4], 0.f, 6.f, 8.f, FMath::FRandRange(0.f, 9.f), true });
		}
		B.bWasDead = G.Dead;
	}
	ShowEffects(Run);

	const float S = Game.Shake * 3.2f;
	const FVector Jolt(FMath::FRandRange(-.5f, .5f) * S, FMath::FRandRange(-.5f, .5f) * S, FMath::FRandRange(-.5f, .5f) * S);
	const FVector Eye(Game.EyeX, Game.EyeY, Game.EyeZ);
	Camera->SetWorldLocationAndRotation(Eye + Jolt, (FVector(Game.AtX, Game.AtY, Game.AtZ) - Eye).Rotation());
	Sky->SetWorldLocation(Eye);
}

void AMystiePawn::ShowEffects(float Run)
{
	// the sword's trail
	const float T = Game.Hero.T;
	const int32 Cut = Game.Hero.Clip != Mystie::M_Attack ? -1 : T > 6.f && T < 10.4f ? 0 : T > 15.8f && T < 20.4f ? 1 : T > 26.4f && T < 30.8f ? 2 : -1;
	if (Cut >= 0 && Run > 0.f)
	{
		const FTransform Bone = Hero.Mesh->GetSocketTransform(TEXT("sword_hard"));
		if (Bone.GetScale3D().X > .5) Slashes.Add({ Bone.TransformPosition(FMath::Lerp(BladeHilt, BladeTip, .2)), Bone.TransformPosition(BladeTip), Clock, Cut });
	}
	Slashes.RemoveAll([this](const FMystieSlash& S) { return Clock - S.Born > .15f; });
	// sparks where a blow landed
	const bool bMine = Game.Hero.Hp < HeroHp;
	HeroHp = Game.Hero.Hp;
	for (int32 i = 0; i < FGame::MaxSparks; i++)
	{
		const Mystie::FSpark& K = Game.Spark[i];
		if (K.Age < SparkAge[i] && K.Age < .2f)
			for (int32 k = 0; k < 10 + FMath::RoundToInt32(14.f * K.Size); k++)
				Bits.Add({ FVector(K.X, K.Y, K.Z), FVector(FMath::FRandRange(-.5f, .5f), FMath::FRandRange(-.5f, .5f), FMath::FRandRange(-.25f, .75f)) * (420.f + 380.f * K.Size), bMine ? FLinearColor(3.f, .5f, .4f) : K.Size > 1.3f ? FLinearColor(3.f, 2.f, .8f) : FLinearColor(2.f, 2.4f, 3.f), 0.f, FMath::FRandRange(.22f, .57f), 5.f, 0.f, false });
		SparkAge[i] = K.Age;
	}
	TArray<FVector> V; TArray<int32> F; TArray<FVector> N; TArray<FVector2D> U; TArray<FLinearColor> C; TArray<FProcMeshTangent> G;
	const auto Quad = [&](const FVector& A, const FVector& B, const FVector& D, const FVector& E, const FLinearColor& K0, const FLinearColor& K1)
	{
		const int32 o = V.Num();
		V.Append({ A, B, D, E });
		C.Append({ K0, K1, K1, K0 });
		for (int32 k = 0; k < 4; k++) { N.Add(FVector::UpVector); U.Add(FVector2D::ZeroVector); }
		F.Append({ o, o + 1, o + 2, o, o + 2, o + 3 });
	};
	for (int32 i = 1; i < Slashes.Num(); i++)
	{
		const FMystieSlash& P = Slashes[i - 1]; const FMystieSlash& Q = Slashes[i];
		if (P.Cut != Q.Cut) continue;
		const float K = FMath::Square(1.f - (Clock - Q.Born) / .15f) * 2.f;
		Quad(P.Hilt, P.Tip, Q.Tip, Q.Hilt, FLinearColor::Black, FLinearColor(.75f * K, .88f * K, K));
	}
	const FVector Right = Camera->GetRightVector(), Up = Camera->GetUpVector();
	for (int32 i = Bits.Num() - 1; i >= 0; i--)
	{
		FMystieBit& B = Bits[i];
		B.Age += Run;
		if (B.Age >= B.Life) { Bits.RemoveAtSwap(i); continue; }
		const float K = 1.f - B.Age / B.Life;
		if (B.bPaper)
		{
			const float A = B.Spin + B.Age * 2.f;
			B.Speed.Z += (26. - B.Speed.Z) * Run * .8;
			B.At += (B.Speed + FVector(FMath::Sin(A), FMath::Cos(A * .8f), 0.f) * 26.f) * Run;
			const FQuat Q = FRotator(A * 80.f, A * 114.f, FMath::Sin(A * 1.5f) * 35.f).Quaternion();
			const FVector X = Q.GetRightVector() * 3.5f * FMath::Min(1.f, K * 4.f), Y = Q.GetUpVector() * 8.5f * FMath::Min(1.f, K * 4.f);
			Quad(B.At - X - Y, B.At - X + Y, B.At + X + Y, B.At + X - Y, B.Color * .8f, B.Color * .8f);
		}
		else
		{
			B.Speed.Z -= 700. * Run;
			B.At += B.Speed * Run;
			const FVector X = Right * B.Size * K, Y = Up * B.Size * K;
			Quad(B.At - X, B.At + Y, B.At + X, B.At - Y, B.Color * K, B.Color * K);
		}
	}
	if (V.Num() == 0) { Effects->ClearMeshSection(0); return; }
	Effects->CreateMeshSection_LinearColor(0, V, F, N, U, C, G, false);
	static const TCHAR* Glow = TEXT("/Game/Mystie/Materials/M_Glow.M_Glow");
	if (!Effects->GetMaterial(0)) Effects->SetMaterial(0, LoadObject<UMaterialInterface>(nullptr, Glow));
}

void AMystieHUD::DrawHUD()
{
	Super::DrawHUD();
	const AMystiePawn* Pawn = Cast<AMystiePawn>(GetOwningPawn());
	if (!Pawn || !Canvas) return;
	const float W = Canvas->ClipX, H = Canvas->ClipY, S = H / 1080.f;
	UFont* Font = GEngine->GetLargeFont();
	const auto Middle = [&](const FString& Text, float Y, const FLinearColor& Color, float Size)
	{
		float TW = 0.f, TH = 0.f;
		GetTextSize(Text, TW, TH, Font, Size);
		DrawText(Text, FLinearColor(0.f, 0.f, 0.f, .8f), (W - TW) / 2.f + 2.f, Y + 2.f, Font, Size);
		DrawText(Text, Color, (W - TW) / 2.f, Y, Font, Size);
	};
	if (!Pawn->bReady)
	{
		Middle(TEXT("The models are not imported yet. In Unreal: Tools > Execute Python Script > Content/Python/mystie_setup.py, then press Play again."), H * .5f, FLinearColor::White, 1.2f * S);
		return;
	}
	const FGame& G = Pawn->Game;
	const FLinearColor Cream(.93f, .84f, .67f), Shade(0.f, 0.f, 0.f, .6f);
	DrawText(TEXT("Mystie"), Cream, 40.f * S, 30.f * S, Font, 1.6f * S);
	DrawRect(Shade, 38.f * S, 76.f * S, 424.f * S, 22.f * S);
	DrawRect(G.Hero.Hp < 35.f ? FLinearColor(1.f, .07f, .05f) : Cream, 40.f * S, 78.f * S, 420.f * S * G.Hero.Hp / 100.f, 18.f * S);
	if (G.Power > 0.f)
	{
		DrawRect(FLinearColor(.27f, .63f, 1.f), 40.f * S, 104.f * S, 420.f * S * G.Power / 60.f, 8.f * S);
		DrawText(FString::Printf(TEXT("Sword strength: %ds"), FMath::CeilToInt32(G.Power)), FLinearColor(.6f, .8f, 1.f), 40.f * S, 116.f * S, Font, 1.f * S);
	}
	for (int32 i = 0; i < FGame::MaxGuests; i++) DrawRect(i < G.Wishes ? FLinearColor(1.f, .57f, .11f) : Shade, W - (40.f + 30.f * (FGame::MaxGuests - i)) * S, 32.f * S, 20.f * S, 48.f * S);
	if (G.Lock >= 0)
	{
		const FVector P = Project(FVector(G.Guest[G.Lock].X, G.Guest[G.Lock].Y, G.Guest[G.Lock].Z + 150.f));
		if (P.Z > 0.) { DrawRect(Cream, P.X - 12.f * S, P.Y - 1.f, 24.f * S, 3.f); DrawRect(Cream, P.X - 1.f, P.Y - 12.f * S, 3.f, 24.f * S); }
	}
	static const TCHAR* Lines[] = { TEXT(""), TEXT("The festival ended hours ago. The lanterns are still lit."), TEXT("That lantern is moving."), TEXT("There was nobody inside. A paper wish floats out."), TEXT("Rested at the bridge. If you fall, you will wake here."), TEXT("Six wishes set free. The street is quiet now. Press R to play again."), TEXT("Get up, Mystie."), TEXT("Red star! Strike now and its attack breaks."), TEXT("It is furious. You cannot stop this one. Dodge!") };
	if (G.Msg > 0 && G.Msg < UE_ARRAY_COUNT(Lines)) Middle(Lines[G.Msg], H * .80f, G.Msg >= Mystie::Msg_Red ? FLinearColor(1.f, .25f, .2f) : Cream, 1.7f * S);
	if (G.Fade > 0.f) DrawRect(FLinearColor(.002f, .003f, .012f, G.Fade), 0.f, 0.f, W, H);
}
