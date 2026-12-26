// The rules of the game: moving, fighting, the Guests' minds, the camera. No Unreal in here on purpose:
// the same file runs in Unreal, in the browser version and in the automatic test (Tools/game/test.cpp).
// Units: cm, seconds, radians. X = up the street, Y = right, Z = up. Yaw 0 looks along X, +yaw turns right.
#pragma once
#include "MystieData.h"
#ifndef MYSTIE_MATH
#include <math.h>
#endif
namespace Mystie {
static const float Pi=3.14159265f;
inline float Clampf(float v,float a,float b){return v<a?a:v>b?b:v;}
inline float Lerpf(float a,float b,float t){return a+(b-a)*t;}
inline float Wrap(float a){while(a>Pi)a-=2*Pi;while(a<-Pi)a+=2*Pi;return a;}
inline float Turn(float a,float b,float most){return Wrap(a+Clampf(Wrap(b-a),-most,most));}
inline float Len(float x,float y){return sqrtf(x*x+y*y);}
inline float Table(const float* T,int N,float f){f=Clampf(f,0,(float)(N-1));int i=(int)f;return i>=N-1?T[N-1]:Lerpf(T[i],T[i+1],f-i);}

enum EMystieClip{M_Idle,M_Run,M_Attack,M_Dodge,M_Hurt,M_Die,M_Clips};
enum EGuestClip{G_Idle,G_Walk,G_Attack,G_Hurt,G_Die,G_Clips};
static const float MystieFrames[]={180,14,48,18,18,70},GuestFrames[]={180,48,78,30,90};
enum EStar{Star_Out,Star_Gold,Star_Red,Star_Fury};
enum EFace{Face_Calm,Face_Angry,Face_Broken};
enum EButton{B_Attack=1,B_Dodge=2,B_Sword=4,B_Lock=8,B_Restart=16};
enum EMsg{Msg_None,Msg_Start,Msg_Seen,Msg_First,Msg_Bridge,Msg_Clear,Msg_Down,Msg_Red,Msg_Fury};

struct FActor{
	float X=0,Y=0,Z=0,Yaw=0;          // where it stands
	int Clip=0,Prev=0;                // the move it plays, and the one it is melting out of
	float T=0,PrevT=0,Blend=1;        // frames into both moves; Blend goes 0..1 towards Clip
	float Hp=100;int Star=Star_Gold,Face=Face_Calm;
	float HomeX=0,HomeY=0,Wait=0,Push=0,PushYaw=0,Flick=0;bool Aware=false,HitA=false,HitB=false,Dead=false,Fury=false;int Anger=0;float Detour=0,Side=1;
};
struct FSpark{float X,Y,Z,Age,Size;};
struct FInput{float MoveX=0,MoveY=0,LookX=0,LookY=0;int Down=0;};   // move: x = right, y = forward (-1..1). look: radians this step. Down: buttons held now

struct FGame{
	static const int MaxGuests=6,MaxSparks=6;
	FActor Hero,Guest[MaxGuests];FSpark Spark[MaxSparks];int NextSpark=0;
	float CamYaw=0,CamPitch=-.10f,CamDist=430,CamSide=0,EyeX=0,EyeY=0,EyeZ=0,AtX=0,AtY=0,AtZ=0,CamFX=0,CamFY=0,CamFZ=0;
	float Power=0,Freeze=0,Shake=0,Fade=1,Safe=0,DodgeWait=0,DodgeYaw=0,DownTime=0,MsgTime=0,Clock=0;
	int Msg=0,Was=0,Combo=0,Wishes=0,Lock=-1;bool Queued=false,Bridge=false,Clear=false,Told=false,Raged=false;float CheckX=-2900,CheckY=34,CheckYaw=0;

	// ---- the ground
	static float StreetY(float x){if(x>=1100)return 0;float c=Clampf(x,-3000,1100);float k=x>300?1-(x-300)/800:1;return 330*sinf(Pi*(c+3000)/4100*1.35f)*(k<0?0:k);}
	static float StreetYaw(float x){return atan2f(StreetY(x+60)-StreetY(x-60),120);}
	static float Ground(float x,float y){
		if(x>1060&&x<1900&&fabsf(y)<230)return 14+118*powf(sinf(Pi*(x-1060)/840),1.15f);
		return x<1200&&fabsf(y-StreetY(x))<=360?0:14;}
	static void PushOut(float& x,float& y,float r){
		for(int pass=0;pass<6;pass++){bool any=false;for(int i=0;i<NumSolids;i++){
			const FBox2& b=Solids[i];float dx=x-b.X,dy=y-b.Y;if(dx*dx+dy*dy>(b.HX+b.HY+r)*(b.HX+b.HY+r))continue;
			float c=cosf(b.Yaw),s=sinf(b.Yaw),u=dx*c+dy*s,v=-dx*s+dy*c,qu=Clampf(u,-b.HX,b.HX),qv=Clampf(v,-b.HY,b.HY),eu=u-qu,ev=v-qv,d=Len(eu,ev);
			if(d>=r)continue;
			if(d>.01f){u=qu+eu/d*r;v=qv+ev/d*r;}
			else{float a=b.HX-fabsf(u),e=b.HY-fabsf(v);if(a<e)u=(u<0?-1:1)*(b.HX+r);else v=(v<0?-1:1)*(b.HY+r);}
			x=b.X+u*c-v*s;y=b.Y+u*s+v*c;any=true;}
		if(!any)break;}
	}
	static bool Blocked(float x,float y,float z,float r){
		if(z<Ground(x,y)+18)return true;
		for(int i=0;i<NumSolids;i++){const FBox2& b=Solids[i];if(z>b.Top+r||b.HX<16||b.HY<16)continue;float dx=x-b.X,dy=y-b.Y,c=cosf(b.Yaw),s=sinf(b.Yaw);if(fabsf(dx*c+dy*s)<b.HX+r&&fabsf(-dx*s+dy*c)<b.HY+r)return true;}
		return false;}
	void Walk(FActor& a,float dx,float dy,float r){            // small steps, so nobody runs through a wall
		int n=1+(int)(Len(dx,dy)/12);for(int i=0;i<n;i++){a.X+=dx/n;a.Y+=dy/n;PushOut(a.X,a.Y,r);}}

	// ---- set-up
	void Say(int m,float t){Msg=m;MsgTime=t;}
	static void Play(FActor& a,int clip,float at=0){a.Prev=a.Clip;a.PrevT=a.T;a.Blend=0;a.Clip=clip;a.T=at;}
	void PlaceGuests(){
		static const float P[MaxGuests][2]={{-760,-90},{120,190},{560,-170},{2650,-560},{2700,560},{3760,-60}};
		for(int i=0;i<MaxGuests;i++){FActor& g=Guest[i];if(g.Dead)continue;g=FActor();g.HomeX=P[i][0];g.HomeY=P[i][1]+(P[i][0]<1100?StreetY(P[i][0]):0);g.X=g.HomeX;g.Y=g.HomeY;PushOut(g.X,g.Y,48);g.Yaw=Pi+StreetYaw(g.X);g.T=(float)(i*37%180);g.Z=Ground(g.X,g.Y);g.Wait=.6f;}
	}
	void Rise(){Hero=FActor();Hero.X=CheckX;Hero.Y=CheckY;Hero.Yaw=CheckYaw;CamYaw=CheckYaw;CamPitch=-.10f;Hero.Z=Ground(CheckX,CheckY);Combo=0;Queued=false;Power=0;Lock=-1;Safe=1.5f;Fade=1;DownTime=0;PlaceGuests();CamFX=Hero.X;CamFY=Hero.Y;CamFZ=Hero.Z;StepCamera(0,FInput());CamDist=490;StepCamera(0,FInput());}
	void Start(){*this=FGame();for(int i=0;i<MaxSparks;i++)Spark[i].Age=9;CheckYaw=StreetYaw(CheckX);CheckY=StreetY(CheckX);Rise();Say(Msg_Start,9);}
	void Hit(float x,float y,float z,float size){Spark[NextSpark]={x,y,z,0,size};NextSpark=(NextSpark+1)%MaxSparks;Shake=size;Freeze=.05f+.06f*size;}

	int Nearest(float reach,float yaw,float cone)const{
		int b=-1;float bd=reach;for(int i=0;i<MaxGuests;i++){const FActor& g=Guest[i];if(g.Dead)continue;float dx=g.X-Hero.X,dy=g.Y-Hero.Y,d=Len(dx,dy);if(d<bd&&fabsf(Wrap(atan2f(dy,dx)-yaw))<cone){bd=d;b=i;}}return b;}

	// ---- the hero's sword against the Guests
	void Cut(int n){
		static const float Dmg[3]={13,13,24};bool any=false;           // gold star: the robe is empty and the sword half misses. red star, or knocked open: it bites
		for(int i=0;i<MaxGuests;i++){
			FActor& g=Guest[i];if(g.Dead)continue;float dx=g.X-Hero.X,dy=g.Y-Hero.Y,d=Len(dx,dy);if(d>205||fabsf(Wrap(atan2f(dy,dx)-Hero.Yaw))>1.35f)continue;
			// break one attack, or hit a gold star three times, and the next attack is a furious one: only a dodge helps
			bool red=g.Clip==G_Attack&&g.T>=5&&g.T<27&&!g.Fury;if(red)g.Anger=3;else if(g.Clip!=G_Hurt)g.Anger++;g.Hp-=Dmg[n]*(red?2.f:g.Clip==G_Hurt?1.f:.55f);g.Aware=true;g.Flick=.35f;any=true;
			Hit(g.X-dx/d*36,g.Y-dy/d*36,g.Z+(n==2?125.f:145.f),red?1.5f:n==2?1.1f:.7f);g.PushYaw=atan2f(dy,dx);
			if(g.Hp<=0){g.Dead=true;g.Star=Star_Out;g.Yaw=Wrap(g.PushYaw+Pi);Play(g,G_Die);Wishes++;Hero.Hp=Clampf(Hero.Hp+25,0,100);if(Wishes==1)Say(Msg_First,6);if(Wishes==MaxGuests){Clear=true;Say(Msg_Clear,12);}}
			else if(g.Clip==G_Hurt)g.Push=40;
			else if(red){g.Yaw=Wrap(g.PushYaw+Pi);Play(g,G_Hurt);g.Wait=.6f;}      // a red star is an opening: the blow lands double and breaks its attack
			else{g.Push=n==2?90.f:45.f;g.Wait=Clampf(g.Wait,0,.25f);}
		}
		if(!any&&n==2)Shake=.5f;
	}
	void Hurt(FActor& g,float dmg){
		if(Safe>0||Hero.Clip==M_Die)return;if(Hero.Clip==M_Dodge&&Hero.T>1&&Hero.T<14)return;
		Hero.Hp-=dmg;Hit(Hero.X,Hero.Y,Hero.Z+110,.9f);Hero.PushYaw=atan2f(Hero.Y-g.Y,Hero.X-g.X);Hero.Yaw=Wrap(Hero.PushYaw+Pi);Safe=1.0f;Combo=0;Queued=false;
		if(Hero.Hp<=0){Hero.Hp=0;Play(Hero,M_Die);Say(Msg_Down,4);}else{Play(Hero,M_Hurt);Hero.Push=230;}
	}

	// ---- one step
	void StepHero(float dt,const FInput& in){
		FActor& h=Hero;int press=in.Down&~Was;Was=in.Down;
		if(Power>0)Power-=dt;if(Safe>0)Safe-=dt;if(DodgeWait>0)DodgeWait-=dt;
		float mx=in.MoveX,my=in.MoveY,ml=Len(mx,my);if(ml>1){mx/=ml;my/=ml;ml=1;}
		float c=cosf(CamYaw),s=sinf(CamYaw),wx=my*c-mx*s,wy=my*s+mx*c,want=ml>.12f?atan2f(wy,wx):h.Yaw;
		if(press&B_Sword)Power=60;                                       // his hand is on the sword: strength and speed for one minute
		if(press&B_Lock)Lock=Lock>=0?-1:Nearest(1300,CamYaw,1.2f);
		if(Lock>=0&&(Guest[Lock].Dead||Len(Guest[Lock].X-h.X,Guest[Lock].Y-h.Y)>1700))Lock=-1;
		float old=h.T;bool stuck=h.Clip==M_Hurt||h.Clip==M_Die;
		if(!stuck&&(press&B_Dodge)&&DodgeWait<=0&&h.Clip!=M_Dodge){h.Yaw=want;DodgeYaw=want;Play(h,M_Dodge);DodgeWait=.75f;Combo=0;Queued=false;old=0;}
		else if(!stuck&&(press&B_Attack)){
			if(h.Clip==M_Attack)Queued=true;
			else if(h.Clip!=M_Dodge||h.T>12){int g=Lock>=0?Lock:Nearest(420,want,1.5f);if(g<0)g=Nearest(260,want,4);h.Yaw=g>=0?atan2f(Guest[g].Y-h.Y,Guest[g].X-h.X):want;Play(h,M_Attack,2);old=2;Combo=0;Queued=false;Power=60;}
		}
		switch(h.Clip){
		case M_Idle:case M_Run:{
			float v=ml>.12f?(Power>0?686.f:460.f)*(ml<.6f?.6f:1.f):0;
			if(v>0){h.Yaw=Turn(h.Yaw,want,11*dt);float k=Clampf(1.3f-fabsf(Wrap(want-h.Yaw)),.25f,1);Walk(h,wx/ml*v*k*dt,wy/ml*v*k*dt,34);if(h.Clip!=M_Run)Play(h,M_Run);h.T+=v*k/22.86f*dt;}
			else{if(h.Clip!=M_Idle)Play(h,M_Idle);h.T+=30*dt;}
			float n=MystieFrames[h.Clip];while(h.T>=n)h.T-=n;}break;
		case M_Attack:{
			h.T+=30*dt;static const float Land[3]={8,18,29},End[3]={14.5f,22.5f,41};
			for(int i=0;i<3;i++)if(old<Land[i]&&h.T>=Land[i])Cut(i);
			float d=Table(MystieAttackTravel,MystieAttackTravelNum,h.T)-Table(MystieAttackTravel,MystieAttackTravelNum,old);int g=Nearest(150,h.Yaw,1.f);if(g>=0)d*=.25f;Walk(h,cosf(h.Yaw)*d*1.4f,sinf(h.Yaw)*d*1.4f,34);
			if(ml>.12f&&(int)h.T%9<5&&Lock<0)h.Yaw=Turn(h.Yaw,want,1.6f*dt);
			if(old<End[Combo]&&h.T>=End[Combo]){if(Combo<2&&Queued){Combo++;Queued=false;int t=Lock>=0?Lock:Nearest(420,ml>.12f?want:h.Yaw,1.5f);if(t>=0)h.Yaw=atan2f(Guest[t].Y-h.Y,Guest[t].X-h.X);}else Play(h,ml>.12f?M_Run:M_Idle);}
			}break;
		case M_Dodge:{h.T+=30*dt;float k=Clampf(1-h.T/17,0,1);Walk(h,cosf(DodgeYaw)*k*(Power>0?1250:1050)*dt,sinf(DodgeYaw)*k*(Power>0?1250:1050)*dt,34);if(h.T>=16)Play(h,ml>.12f?M_Run:M_Idle);}break;
		case M_Hurt:h.T+=30*dt;Walk(h,cosf(h.PushYaw)*h.Push*dt,sinf(h.PushYaw)*h.Push*dt,34);h.Push*=1-Clampf(6*dt,0,1);if(h.T>=16)Play(h,M_Idle);break;
		case M_Die:h.T=Clampf(h.T+30*dt,0,69);DownTime+=dt;if(DownTime>2.6f)Fade=Clampf(Fade+dt*1.4f,0,1);if(DownTime>3.6f)Rise();return;
		}
		if(!Bridge&&h.X>1750){Bridge=true;CheckX=1950;CheckY=0;CheckYaw=0;Say(Msg_Bridge,6);}
	}
	void StepGuest(int i,float dt,bool& busy){
		FActor& g=Guest[i];float dx=Hero.X-g.X,dy=Hero.Y-g.Y,d=Len(dx,dy),to=atan2f(dy,dx),old=g.T;bool up=Hero.Clip!=M_Die;if(g.Wait>0)g.Wait-=dt;if(g.Flick>0)g.Flick-=dt;
		auto Slide=[&](const float* T,int N){float s=Table(T,N,g.T)-Table(T,N,old);Walk(g,cosf(g.Yaw)*s,sinf(g.Yaw)*s,48);};
		switch(g.Clip){
		case G_Idle:case G_Walk:{
			g.T+=30*dt*(g.Clip==G_Walk?1.5f:1);float n=GuestFrames[g.Clip];while(g.T>=n)g.T-=n;
			if(!g.Aware&&up&&d<820&&(g.X<1100)==(Hero.X<1300)){g.Aware=true;if(!Told){Told=true;Say(Msg_Seen,5);}}
			if(g.Aware&&(d>2300||!up))g.Aware=false;
			if(g.Push>1){Walk(g,cosf(g.PushYaw)*g.Push*3*dt,sinf(g.PushYaw)*g.Push*3*dt,48);g.Push*=1-Clampf(7*dt,0,1);}
			float gx=Hero.X,gy=Hero.Y,far_=d;if(!g.Aware){gx=g.HomeX;gy=g.HomeY;far_=Len(gx-g.X,gy-g.Y)+150;}
			float stop=busy&&g.Aware?330.f:215.f;                       // the others hang back while one of them strikes
			if(g.Aware||far_>200){
				float gyaw=atan2f(gy-g.Y,gx-g.X);g.Yaw=Turn(g.Yaw,gyaw,2.4f*dt);
				if(far_>stop){if(g.Clip!=G_Walk)Play(g,G_Walk);float v=(g.Aware?205.f:120.f)*dt,ox=g.X,oy=g.Y,a=g.Yaw+(g.Detour>0?g.Side*1.25f:0);Walk(g,cosf(a)*v,sinf(a)*v,48);
					if(g.Detour>0)g.Detour-=dt;if(Len(g.X-ox,g.Y-oy)<v*.45f){if(g.Detour>0)g.Side=-g.Side;g.Detour=1.1f;}}      // something is in the way: go round it
				else if(g.Clip!=G_Idle)Play(g,G_Idle);
				if(g.Aware&&up&&!busy&&g.Wait<=0&&d<290&&fabsf(Wrap(to-g.Yaw))<.5f){Play(g,G_Attack);g.HitA=g.HitB=false;busy=true;g.Fury=g.Anger>=3;g.Anger=0;if(g.Fury&&!Raged){Raged=true;Say(Msg_Fury,5);}if(Msg==Msg_None&&Wishes==0)Say(Msg_Red,3);}
			}else if(g.Clip!=G_Idle)Play(g,G_Idle);
			}break;
		case G_Attack:
			g.T+=30*dt;Slide(GuestAttackTravel,GuestAttackTravelNum);if(g.T<22||(g.T>32&&g.T<41))g.Yaw=Turn(g.Yaw,to,1.9f*dt);
			for(int k=0;k<2;k++){bool& done=k?g.HitB:g.HitA;float a=k?44.f:26.f;if(!done&&g.T>=a&&g.T<=a+5&&d<235&&fabsf(Wrap(to-g.Yaw))<1.15f){done=true;Hurt(g,k?16.f:20.f);}}
			if(g.T>=77){Play(g,G_Idle);g.Wait=1.1f+.35f*(i%3);}break;
		case G_Hurt:g.T+=30*dt;Slide(GuestHurtTravel,GuestHurtTravelNum);if(g.T>=29)Play(g,G_Idle);break;
		case G_Die:g.T=Clampf(g.T+30*dt,0,89);Slide(GuestDieTravel,GuestDieTravelNum);break;
		}
		g.Star=g.Dead?(g.T<40&&((int)(g.T/2.5f)%3)!=0?Star_Gold:Star_Out):g.Clip==G_Attack&&g.T>=5&&g.T<62?(g.Fury?Star_Fury:Star_Red):g.Flick>0&&((int)(g.Flick*30)%4)<2?Star_Out:Star_Gold;
		g.Face=g.Dead||g.Clip==G_Hurt||g.Hp<=40?Face_Broken:g.Clip==G_Attack&&g.T>=11&&g.T<66?Face_Angry:Face_Calm;
	}
	void StepCamera(float dt,const FInput& in){
		CamYaw=Wrap(CamYaw+in.LookX);CamPitch=Clampf(CamPitch+in.LookY,-.95f,.50f);
		if(Lock>=0){const FActor& g=Guest[Lock];CamYaw=Turn(CamYaw,atan2f(g.Y-Hero.Y,g.X-Hero.X),3.5f*dt*(.2f+fabsf(Wrap(atan2f(g.Y-Hero.Y,g.X-Hero.X)-CamYaw))));CamPitch=Lerpf(CamPitch,-.12f,Clampf(2*dt,0,1));}
		float k=Clampf(12*dt,0,1);CamFX+=(Hero.X-CamFX)*k;CamFY+=(Hero.Y-CamFY)*k;CamFZ+=(Hero.Z-CamFZ)*Clampf(7*dt,0,1);
		float cx=cosf(CamYaw)*cosf(CamPitch),cy=sinf(CamYaw)*cosf(CamPitch),cz=sinf(CamPitch),side=0;
		while(side<62&&!Blocked(CamFX-sinf(CamYaw)*(side+6),CamFY+cosf(CamYaw)*(side+6),CamFZ+156,18))side+=6;CamSide=Lerpf(CamSide,side,side<CamSide?1:Clampf(4*dt,0,1));side=CamSide;      // looks over his shoulder, but never from inside a wall
		AtX=CamFX-sinf(CamYaw)*side;AtY=CamFY+cosf(CamYaw)*side;AtZ=CamFZ+156;
		float free=0;for(float q=12;q<=490;q+=12){if(Blocked(AtX-cx*q,AtY-cy*q,AtZ-cz*q,16))break;free=q;}
		CamDist=free<CamDist?free:Lerpf(CamDist,free,Clampf(3*dt,0,1));if(CamDist<70)CamDist=70;
		EyeX=AtX-cx*CamDist;EyeY=AtY-cy*CamDist;EyeZ=AtZ-cz*CamDist;if(EyeZ<Ground(EyeX,EyeY)+14)EyeZ=Ground(EyeX,EyeY)+14;
	}
	void Step(float dt,const FInput& in){
		dt=Clampf(dt,0,.05f);Clock+=dt;if(in.Down&B_Restart&&!(Was&B_Restart)){Start();Was=in.Down;return;}
		if(MsgTime>0){MsgTime-=dt;if(MsgTime<=0)Msg=Msg_None;}
		if(Hero.Clip!=M_Die&&Fade>0)Fade=Clampf(Fade-dt*.9f,0,1);
		for(int i=0;i<MaxSparks;i++)Spark[i].Age+=dt;Shake=Clampf(Shake-dt*4,0,2);
		if(Freeze>0){Freeze-=dt;int fresh=in.Down&~Was;if((fresh&B_Attack)&&Hero.Clip==M_Attack)Queued=true;Was=in.Down&~(fresh&~B_Attack);StepCamera(dt,in);return;}      // time stops for a blink when a blow lands
		StepHero(dt,in);
		bool busy=false;for(int i=0;i<MaxGuests;i++)if(!Guest[i].Dead&&Guest[i].Clip==G_Attack)busy=true;
		for(int i=0;i<MaxGuests;i++)StepGuest(i,dt,busy);
		for(int i=0;i<MaxGuests;i++){                                         // nobody stands inside anybody
			FActor& g=Guest[i];if(g.Dead)continue;
			for(int j=-1;j<i;j++){FActor& o=j<0?Hero:Guest[j];if(o.Dead)continue;float dx=g.X-o.X,dy=g.Y-o.Y,d=Len(dx,dy),r=j<0?84.f:150.f;if(d<r&&d>.1f){float p=(r-d)/d*(j<0?.5f:.5f);g.X+=dx*p;g.Y+=dy*p;PushOut(g.X,g.Y,48);if(!(j<0&&Hero.Clip==M_Die)){o.X-=dx*p;o.Y-=dy*p;PushOut(o.X,o.Y,j<0?34.f:48.f);}}}
		}
		for(int i=-1;i<MaxGuests;i++){FActor& a=i<0?Hero:Guest[i];a.Z=Lerpf(a.Z,Ground(a.X,a.Y),Clampf(16*dt,0,1));a.Blend=Clampf(a.Blend+dt*(a.Clip==(i<0?(int)M_Attack:(int)G_Attack)||(i<0&&a.Clip==M_Hurt)||(i>=0&&a.Clip==G_Hurt)?16.f:8.f),0,1);}
		StepCamera(dt,in);
	}
};
}
