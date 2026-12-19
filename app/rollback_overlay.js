// Injected into an older game so the player can safely return.
addEventListener('DOMContentLoaded',()=>{
 const button=document.createElement('button');
 button.textContent='Return to current version';
 Object.assign(button.style,{position:'fixed',bottom:'12px',right:'12px',zIndex:99999,
  padding:'10px 15px',border:'1px solid #e4bc73',borderRadius:'8px',background:'#211c29',
  color:'#fff',font:'bold 14px sans-serif',cursor:'pointer'});
 button.onclick=async()=>{
  if(!confirm('Return to the current version? Progress made in this older version will be discarded.'))return;
  button.disabled=true;
  try{
   const saves=await window.stickApp.rollbackData();
   if(!saves||typeof saves!=='object')throw Error('Save snapshot unavailable');
   for(const k of Object.keys(localStorage))if(k.startsWith('stickstory'))localStorage.removeItem(k);
   for(const [k,v] of Object.entries(saves))if(k.startsWith('stickstory')&&typeof v==='string')localStorage.setItem(k,v);
   if(!await window.stickApp.rollbackFinish())throw Error('Could not return');
  }catch(e){alert('Could not return safely. Your saved snapshot remains available.');button.disabled=false;}
 };
 document.body.appendChild(button);
});
