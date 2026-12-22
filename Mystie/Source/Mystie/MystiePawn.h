// Runs the rules (MystieCore.h) and shows them: the town, the lamps, Mystie, the Guests, the sword's trail, the camera.
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Pawn.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "MystieCore.h"
#include "MystiePawn.generated.h"

class UCameraComponent; class USkeletalMeshComponent; class UStaticMeshComponent; class UProceduralMeshComponent;
class UPointLightComponent; class UMaterialInstanceDynamic; class UAnimSequence; class UTexture; class UMaterialInterface;

USTRUCT()
struct FMystieBody
{
	GENERATED_BODY()
	UPROPERTY() TObjectPtr<USkeletalMeshComponent> Mesh;
	UPROPERTY() TObjectPtr<UPointLightComponent> Star;
	UPROPERTY() TArray<TObjectPtr<UAnimSequence>> Moves;
	UPROPERTY() TArray<TObjectPtr<UMaterialInstanceDynamic>> Skins;
	UPROPERTY() TObjectPtr<UMaterialInstanceDynamic> Face;
	UPROPERTY() TObjectPtr<UMaterialInstanceDynamic> Lantern;
	FVector KeyDir = FVector(0, 0, 1), KeyColor = FVector::ZeroVector;
	bool bLit = false, bWasDead = false;
};

struct FMystieBit { FVector At, Speed; FLinearColor Color; float Age, Life, Size, Spin; bool bPaper; };
struct FMystieSlash { FVector Hilt, Tip; float Born; int32 Cut; };

UCLASS()
class MYSTIE_API AMystiePawn : public APawn
{
	GENERATED_BODY()
public:
	AMystiePawn();
	virtual void BeginPlay() override;
	virtual void Tick(float DeltaSeconds) override;
	Mystie::FGame Game;
	bool bReady = false;
private:
	UPROPERTY() TObjectPtr<UCameraComponent> Camera;
	UPROPERTY() TObjectPtr<UStaticMeshComponent> Town;
	UPROPERTY() TObjectPtr<UStaticMeshComponent> Sky;
	UPROPERTY() TObjectPtr<UProceduralMeshComponent> Effects;
	UPROPERTY() FMystieBody Hero;
	UPROPERTY() TArray<FMystieBody> Guests;
	UPROPERTY() TMap<FName, TObjectPtr<UTexture>> Pictures;
	FVector BladeHilt, BladeTip;
	TArray<FMystieBit> Bits;
	TArray<FMystieSlash> Slashes;
	float SparkAge[Mystie::FGame::MaxSparks];
	float Clock = 0.f, HeroHp = 100.f;
	Mystie::FInput ReadHands(float DeltaSeconds) const;
	bool MakeBody(FMystieBody& Body, const TCHAR* Who, const TArray<FName>& Moves);
	void ShowBody(FMystieBody& Body, const Mystie::FActor& A, float DeltaSeconds);
	void Light(FMystieBody& Body, float DeltaSeconds) const;
	void ShowEffects(float DeltaSeconds);
	UTexture* Picture(FName Name);
};

UCLASS()
class MYSTIE_API AMystieHUD : public AHUD
{
	GENERATED_BODY()
public:
	virtual void DrawHUD() override;
};

UCLASS()
class MYSTIE_API AMystieGameMode : public AGameModeBase
{
	GENERATED_BODY()
public:
	AMystieGameMode();
};
