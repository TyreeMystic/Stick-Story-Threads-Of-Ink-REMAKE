#include "MystieAnim.h"
#include "Animation/AnimSequence.h"
#include "Animation/AnimNodeBase.h"
#include "AnimationRuntime.h"

void FMystieAnimProxy::PreUpdate(UAnimInstance* InAnimInstance, float DeltaSeconds)
{
	FAnimInstanceProxy::PreUpdate(InAnimInstance, DeltaSeconds);
	if (const UMystieAnim* From = Cast<UMystieAnim>(InAnimInstance))
	{
		Now = From->Now; Before = From->Before; NowTime = From->NowTime; BeforeTime = From->BeforeTime; Blend = From->Blend;
	}
}

static void Sample(const UAnimSequence* Move, float Time, FPoseContext& Into)
{
	FAnimationPoseData Data(Into);
	Move->GetAnimationPose(Data, FAnimExtractContext(static_cast<double>(FMath::Clamp(Time, 0.f, Move->GetPlayLength())), false));
}

bool FMystieAnimProxy::Evaluate(FPoseContext& Output)
{
	if (!Now) { Output.ResetToRefPose(); return true; }
	if (!Before || Blend >= 1.f) { Sample(Now, NowTime, Output); return true; }
	FPoseContext A(Output), B(Output);
	Sample(Now, NowTime, A);
	Sample(Before, BeforeTime, B);
	const FAnimationPoseData DataA(A), DataB(B);
	FAnimationPoseData DataOut(Output);
	FAnimationRuntime::BlendTwoPosesTogether(DataA, DataB, FMath::SmoothStep(0.f, 1.f, Blend), DataOut);
	return true;
}
