// Plays the whole game by itself and checks the rules. g++ -std=c++17 -Wall -Wextra test.cpp -o test && ./test
#include "../../Source/Mystie/MystieCore.h"
#include <stdio.h>
#include <stdlib.h>
using namespace Mystie;
static int Bad=0;
#define CHECK(c,...) do{bool ok_=(c);if(!ok_)Bad++;printf("%s  ",ok_?"ok  ":"FAIL");printf(__VA_ARGS__);printf("\n");}while(0)
static bool Sane(const FGame& g){const float* p=(const float*)&g.Hero;(void)p;return g.Hero.X==g.Hero.X&&g.EyeX==g.EyeX&&fabsf(g.Hero.Y)<2000&&g.Hero.X>-3300&&g.Hero.X<4600;}
// a simple player. skill 0: only mashes attack. 1: waits for red, hits, dodges when too late
static FInput Bot(const FGame& g,int skill,int f){
	FInput in;int t=-1;float bd=1e9;for(int i=0;i<FGame::MaxGuests;i++)if(!g.Guest[i].Dead){float d=g.Guest[i].X-g.Hero.X;d=fabsf(d);if(d<bd){bd=d;t=i;}}
	if(t<0)return in;const FActor& e=g.Guest[t];float tx=e.X,ty=e.Y;if(g.Hero.X<1100&&tx>1300){if(g.Hero.X<1000){tx=g.Hero.X+200;ty=FGame::StreetY(tx);}else{tx=1500;ty=0;}}else if(g.Hero.X<1900&&tx>1900){tx=2000;ty=0;}else if(g.Hero.X<e.X-500&&g.Hero.X<1000){tx=g.Hero.X+200;ty=FGame::StreetY(tx);}
	static float lx=0,ly=0;static int round_=0,lf=-1;if(f%10==0&&f!=lf){lf=f;if(Len(g.Hero.X-lx,g.Hero.Y-ly)<8&&g.Hero.Clip==M_Run)round_=60;lx=g.Hero.X;ly=g.Hero.Y;}if(round_>0)round_--;
	float a=atan2f(ty-g.Hero.Y,tx-g.Hero.X)-g.CamYaw+(round_>0?1.2f:0),d=Len(e.X-g.Hero.X,e.Y-g.Hero.Y);bool near=d<200;in.MoveX=sinf(a);in.MoveY=cosf(a);
	if(skill==0){if(near){in.MoveX=in.MoveY=0;if(f%8<4)in.Down|=B_Attack;}return in;}
	bool red=e.Clip==G_Attack;
	if(red&&e.T>(e.Fury?20:18)&&e.T<46&&d<330&&g.Hero.Clip!=M_Attack){in.MoveX=-in.MoveX;in.MoveY=-in.MoveY;if(f%4<2)in.Down|=B_Dodge;}
	else if(red&&!e.Fury&&e.T<18&&d<200){if(f%4<2)in.Down|=B_Attack;}
	else if(e.Clip==G_Hurt||(red&&e.T>50)){if(d<210){in.MoveX=in.MoveY=0;if(f%8<4)in.Down|=B_Attack;}}
	else if(d<195){in.MoveX=in.MoveY=0;}
	return in;}
int main(){
	FGame g;g.Start();CHECK(Sane(g)&&g.Hero.Hp==100,"starts at the gate (%.0f, %.0f), eye %.0f %.0f %.0f",g.Hero.X,g.Hero.Y,g.EyeX,g.EyeY,g.EyeZ);
	for(int i=0;i<FGame::MaxGuests;i++){float x=g.Guest[i].X,y=g.Guest[i].Y,a=x,b=y;FGame::PushOut(a,b,40);CHECK(Len(a-x,b-y)<1,"guest %d stands free at %.0f %.0f",i,x,y);}
	// speed with and without the sword
	FInput in;in.MoveY=1;float x0=g.Hero.X;for(int i=0;i<60;i++)g.Step(1/60.f,in);float slow=g.Hero.X-x0;g.Start();in.Down=B_Sword;x0=g.Hero.X;for(int i=0;i<60;i++)g.Step(1/60.f,in);float fast=g.Hero.X-x0;CHECK(fast>slow*1.3f&&slow>300,"one second of running: %.0f cm, with the sword's power %.0f cm",slow,fast);
	in=FInput();for(int i=0;i<60*58;i++)g.Step(1/60.f,in);CHECK(g.Power>0,"power still there after 59 s");for(int i=0;i<60*2;i++)g.Step(1/60.f,in);CHECK(g.Power<=0,"power gone after 61 s");
	// a Guest that finds him wins if he does nothing, and he gets up again
	g.Start();g.Hero.X=-1000;g.Hero.Y=FGame::StreetY(-1000);in=FInput();int down=0,up=0;float first=0;for(int i=0;i<60*60&&!up;i++){g.Step(1/60.f,in);if(!first&&g.Hero.Hp<100)first=i/60.f;if(g.Hero.Clip==M_Die)down=1;else if(down)up=1;}CHECK(down&&up&&g.Hero.Hp==100,"standing still: first blow after %.1f s, beaten, then back at the gate",first);
	// dodge
	g.Start();g.Hero.X=0;g.Hero.Y=0;g.Safe=0;g.Guest[0].X=150;g.Guest[0].Y=0;in=FInput();in.Down=B_Dodge;g.Step(1/60.f,in);for(int i=0;i<6;i++)g.Step(1/60.f,in);float hp=g.Hero.Hp;g.Hurt(g.Guest[0],20);CHECK(g.Hero.Hp==hp,"a dodge goes through a claw");
	// the camera must never sit inside a wall, whichever way he looks
	{int bad=0,all=0;for(float x=-2900;x<4000;x+=130)for(int e=-1;e<=1;e++)for(int a=0;a<8;a++){g.Start();g.Hero.X=x;g.Hero.Y=(x<1100?FGame::StreetY(x):0)+e*(x>1000&&x<1950?180:470);FGame::PushOut(g.Hero.X,g.Hero.Y,34);if(FGame::Blocked(g.Hero.X,g.Hero.Y,156,8))continue;g.CamFX=g.Hero.X;g.CamFY=g.Hero.Y;g.CamYaw=a*Pi/4;for(int i=0;i<4;i++)g.StepCamera(1/60.f,FInput());g.CamDist=490;g.StepCamera(1/60.f,FInput());all++;if(FGame::Blocked(g.AtX,g.AtY,g.AtZ,8)||(g.CamDist>75&&FGame::Blocked(g.EyeX,g.EyeY,g.EyeZ+20,2)))bad++;}CHECK(bad==0,"camera outside the walls in %d of %d looks",all-bad,all);}
	// red star
	g.Start();for(int i=0;i<200;i++)g.Step(1/60.f,FInput());g.Hero.X=0;g.Hero.Y=0;g.Hero.Yaw=0;FActor& e=g.Guest[1];e.X=140;e.Y=0;FGame::Play(e,G_Attack,12);e.Hp=100;g.Cut(0);CHECK(e.Hp==74&&e.Clip==G_Hurt,"red star: double damage (%.0f left) and its attack breaks",e.Hp);
	FGame::Play(e,G_Idle);g.Hero.X=e.X-140;g.Hero.Y=e.Y;g.Cut(0);CHECK(e.Hp>66&&e.Hp<68&&e.Clip==G_Idle,"gold star: about half damage, it keeps coming");
	// whole game at several frame rates and by two kinds of player
	for(int skill=0;skill<2;skill++)for(int hz=30;hz<=120;hz*=2){
		g.Start();int deaths=0,f=0;float lost=0;bool was=false,sane=true,moved=true;float stuck=0,lx=0,ly=0;(void)moved;
		for(;f<hz*600&&!g.Clear;f++){FInput b=Bot(g,skill,f*60/hz);float h0=g.Hero.Hp;g.Step(1.f/hz,b);if(g.Hero.Hp<h0)lost+=h0-g.Hero.Hp;sane=sane&&Sane(g);bool dead=g.Hero.Clip==M_Die;if(dead&&!was)deaths++;was=dead;if(f%hz==0){stuck=Len(g.Hero.X-lx,g.Hero.Y-ly)<2?stuck+1:0;lx=g.Hero.X;ly=g.Hero.Y;}float a=g.Hero.X,c=g.Hero.Y;FGame::PushOut(a,c,30);if(Len(a-g.Hero.X,c-g.Hero.Y)>3)sane=false;}
		CHECK(sane&&g.Clear,"%s player at %3d fps: %s in %d s, beaten %d times, %d wishes, health lost %.0f",skill?"careful":"mashing",hz,g.Clear?"finished":"stuck",f/hz,deaths,g.Wishes,lost);if(!g.Clear)printf("      at %.0f %.0f stuck %.0f s\n",g.Hero.X,g.Hero.Y,stuck);}
	// random hands for ten minutes must never break anything or leave the town
	srand(4);g.Start();bool sane=true;FInput r;for(int i=0;i<60*600;i++){if(i%20==0){r.MoveX=rand()%201/100.f-1;r.MoveY=rand()%201/100.f-.8f;r.LookX=(rand()%201/100.f-1)*.05f;r.LookY=(rand()%201/100.f-1)*.02f;}r.Down=rand()%6==0?rand()%16:0;g.Step(1/60.f,r);sane=sane&&Sane(g);}CHECK(sane,"ten minutes of random keys");
	printf(Bad?"%d FAILED\n":"all good\n",Bad);return Bad!=0;}
