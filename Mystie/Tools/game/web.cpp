// The doorway between the rules and the browser. build.sh turns this into Web/mystie.wasm
#define MYSTIE_MATH
extern "C"{float sinf(float);float cosf(float);float atan2f(float,float);float powf(float,float);
void* memset(void* d,int v,__SIZE_TYPE__ n){unsigned char* p=(unsigned char*)d;while(n--)*p++=(unsigned char)v;return d;}
void* memcpy(void* d,const void* s,__SIZE_TYPE__ n){unsigned char* p=(unsigned char*)d;const unsigned char* q=(const unsigned char*)s;while(n--)*p++=*q++;return d;}}
static inline float sqrtf(float v){return __builtin_sqrtf(v);}
static inline float fabsf(float v){return __builtin_fabsf(v);}
#include "../../Source/Mystie/MystieCore.h"
using namespace Mystie;
static FGame G;static float Out[256];
static void Fill(){
	float* o=Out;*o++=G.EyeX;*o++=G.EyeY;*o++=G.EyeZ;*o++=G.AtX;*o++=G.AtY;*o++=G.AtZ;*o++=G.CamYaw;*o++=G.Shake;*o++=G.Fade;*o++=G.Power;*o++=(float)G.Msg;*o++=(float)G.Wishes;*o++=(float)G.Lock;*o++=G.Freeze;*o++=G.Safe;*o++=(float)G.Clear;
	for(int i=-1;i<FGame::MaxGuests;i++){const FActor& a=i<0?G.Hero:G.Guest[i];*o++=a.X;*o++=a.Y;*o++=a.Z;*o++=a.Yaw;*o++=(float)a.Clip;*o++=a.T;*o++=(float)a.Prev;*o++=a.PrevT;*o++=a.Blend;*o++=a.Hp;*o++=(float)a.Star;*o++=(float)a.Face;*o++=(float)a.Dead;*o++=(float)a.Aware;}
	for(int i=0;i<FGame::MaxSparks;i++){const FSpark& s=G.Spark[i];*o++=s.X;*o++=s.Y;*o++=s.Z;*o++=s.Age;*o++=s.Size;}}
#define API extern "C" __attribute__((visibility("default")))
API float* state(){return Out;}
API void start(){G.Start();Fill();}
API void step(float dt,float mx,float my,float lx,float ly,int down){FInput in;in.MoveX=mx;in.MoveY=my;in.LookX=lx;in.LookY=ly;in.Down=down;G.Step(dt,in);Fill();}
API void put(float x,float y,float yaw){G.Hero.X=x;G.Hero.Y=y;G.Hero.Yaw=G.CamYaw=yaw;Fill();}      // for test pictures only
