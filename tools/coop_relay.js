// Optional TURN relay for networks that cannot connect directly.
const COOP_RELAY_KEY='stickstory_turn';
function coopRelayRead(){
 try{const r=JSON.parse(localStorage.getItem(COOP_RELAY_KEY)||'null');
  return r&&/^turns?:[^\s]+$/i.test(r.url||'')?r:null;
 }catch{return null;}
}
function coopPeerOptions(){
 const r=coopRelayRead();if(!r)return {};
 return {config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},
  {urls:r.url,username:r.user||'',credential:r.pass||''}]}};
}
function coopRelayDialog(){
 if(document.getElementById('stick-relay-dialog'))return;
 const d=document.createElement('dialog');d.id='stick-relay-dialog';
 d.style.cssText='background:#241d2c;color:#fff;border:1px solid #c9a36d;border-radius:14px;padding:24px;width:min(420px,85vw);font:16px system-ui;box-shadow:0 12px 50px #0008';
 const title=document.createElement('h2');title.textContent='Co-op relay';d.appendChild(title);
 const help=document.createElement('p');help.textContent='Optional TURN server for restrictive networks. Enter credentials supplied by your relay provider. Changes apply to the next room.';d.appendChild(help);
 const current=coopRelayRead()||{},fields=[];
 for(const [label,key,placeholder,type] of [['Server URL','url','turn:your-server:3478','text'],['Username','user','Username','text'],['Password','pass','Password','password']]){
  const l=document.createElement('label');l.textContent=label;l.style.cssText='display:block;margin:12px 0 4px';
  const input=document.createElement('input');input.type=type;input.placeholder=placeholder;input.value=current[key]||'';
  input.style.cssText='display:block;box-sizing:border-box;width:100%;padding:9px;background:#18131e;color:white;border:1px solid #796b81;border-radius:5px';
  l.appendChild(input);d.appendChild(l);fields.push(input);
 }
 const error=document.createElement('p');error.style.color='#ffbb91';d.appendChild(error);
 const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.style.cssText='padding:8px 13px;margin-right:8px;cursor:pointer';b.onclick=fn;d.appendChild(b);};
 button('Save',()=>{
  const [url,user,pass]=fields.map(f=>f.value.trim());
  if(url&&!/^turns?:[^\s]+$/i.test(url)){error.textContent='Use a turn: or turns: server URL.';return;}
  try{if(url)localStorage.setItem(COOP_RELAY_KEY,JSON.stringify({url,user,pass}));else localStorage.removeItem(COOP_RELAY_KEY);
   d.close();toast('Co-op relay settings saved','#9fe8b8');
  }catch{error.textContent='Could not save these settings.';}
 });
 button('Clear',()=>{fields.forEach(f=>f.value='');error.textContent='Save to use the default connection.';});
 button('Cancel',()=>d.close());
 d.addEventListener('keydown',e=>e.stopPropagation());d.addEventListener('keyup',e=>e.stopPropagation());
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.appendChild(d);d.showModal();fields[0].focus();
}
{const items=settingsItems;settingsItems=function(){
 const out=items();out.splice(Math.max(0,out.length-1),0,{name:'Co-op relay',label:'Co-op relay',
  value:coopRelayRead()?'Configured':'Automatic',act:coopRelayDialog});return out;
};}
