// Shows one move, melting out of the one before. The rules decide which moves and how far along they are.
#pragma once
#include "CoreMinimal.h"
#include "Animation/AnimInstance.h"
#include "Animation/AnimInstanceProxy.h"
#include "MystieAnim.generated.h"

class UAnimSequence;

struct FMystieAnimProxy : public FAnimInstanceProxy
{
	FMystieAnimProxy() {}
	explicit FMystieAnimProxy(UAnimInstance* Instance) : FAnimInstanceProxy(Instance) {}
	virtual void PreUpdate(UAnimInstance* InAnimInstance, float DeltaSeconds) override;
	virtual bool Evaluate(FPoseContext& Output) override;
	const UAnimSequence* Now = nullptr;
	const UAnimSequence* Before = nullptr;
	float NowTime = 0.f, BeforeTime = 0.f, Blend = 1.f;
};

UCLASS(Transient)
class MYSTIE_API UMystieAnim : public UAnimInstance
{
	GENERATED_BODY()
public:
	UPROPERTY(Transient) TObjectPtr<UAnimSequence> Now;
	UPROPERTY(Transient) TObjectPtr<UAnimSequence> Before;
	float NowTime = 0.f, BeforeTime = 0.f, Blend = 1.f;
protected:
	virtual FAnimInstanceProxy* CreateAnimInstanceProxy() override { return new FMystieAnimProxy(this); }
};
