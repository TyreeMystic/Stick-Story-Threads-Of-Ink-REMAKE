// ===================== v31.5: A REAL GUN =====================
// Drawn along the forearm: slide + barrel pointing where the arm points, grip and trigger guard hanging below the hand.
function drawGun(eF,s,lw){const dx=eF[2]-eF[0],dy=eF[3]-eF[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 let vx=-uy,vy=ux;if(vy<0){vx=-vx;vy=-vy;}                       // "down" side of the gun
 const hx=eF[2],hy=eF[3],k=s*0.82,gu=-0.5,gv=9,P=(u,v)=>[hx+(ux*(u-gu)+vx*(v-gv))*k,hy+(uy*(u-gu)+vy*(v-gv))*k];   // the hand holds the grip
 const poly=(pts,fill)=>{ctx.beginPath();pts.forEach((q,i)=>{const [x,y]=P(q[0],q[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=Math.max(1.2,lw*0.28);ctx.strokeStyle='#000';ctx.stroke();};
 ctx.save();ctx.lineJoin='round';
 poly([[-3,4],[4,4],[2,15],[-5,14]],'#2b2b30');                    // grip
 poly([[4,4],[9,4],[9,8],[5,9]],'#1c1c20');                         // trigger guard
 poly([[-6,-4],[17,-4],[17,4],[-6,4]],'#3c3d44');                   // slide / body
 poly([[17,-2.4],[24,-2.4],[24,2.2],[17,2.2]],'#26272c');           // barrel
 poly([[13,-6],[16,-6],[16,-4],[13,-4]],'#1c1c20');                 // front sight
 const [a1,b1]=P(-4,-2.6),[a2,b2]=P(15,-2.6);ctx.strokeStyle='rgba(255,255,255,0.35)';ctx.lineWidth=Math.max(1,lw*0.22);ctx.beginPath();ctx.moveTo(a1,b1);ctx.lineTo(a2,b2);ctx.stroke();   // shine
 ctx.restore();}
