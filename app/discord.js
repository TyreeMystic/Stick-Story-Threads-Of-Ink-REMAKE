// Discord desktop IPC. No account credentials, network service or native dependencies.
const net = require('node:net');
const applicationId = process.env.STICK_DISCORD_ID || '1584567210226221170';
function presence(id = applicationId) {
  const configured = /^\d{17,20}$/.test(id);
  let socket, timer, ready = false, activity, last = '', sent = 0, nonce = 0;
  const start = Math.floor(Date.now()/1000);
  function send(op, data) {
    const body = Buffer.from(JSON.stringify(data)), header = Buffer.alloc(8);
    header.writeUInt32LE(op);
    header.writeUInt32LE(body.length,4);
    socket.write(Buffer.concat([header,body]));
  }
  function flush() {
    if (!ready || !activity || timer || JSON.stringify(activity) === last) return;
    const wait = sent + 15000 - Date.now();
    if (wait > 0) {
      timer = setTimeout(()=>{timer=null;flush()},wait);
      return;
    }
    last = JSON.stringify(activity);
    sent = Date.now();
    send(1,{cmd:'SET_ACTIVITY',args:{pid:process.pid,activity},nonce:String(++nonce)});
  }
  function connect(index=0) {
    if (!activity || socket) return;
    const s = socket = net.createConnection('\\\\?\\pipe\\discord-ipc-'+index);
    let buf = Buffer.alloc(0), connected = false;
    s.setTimeout(5000,()=>s.destroy());
    s.on('error',()=>s.destroy());
    s.once('connect',()=>{if(s===socket) send(0,{v:1,client_id:id})});
    s.on('data',chunk=>{
      if(s!==socket)return;
      buf=Buffer.concat([buf,chunk]);
      while(buf.length>=8){
        const op=buf.readUInt32LE(), len=buf.readUInt32LE(4);
        if(len>1048576)return s.destroy();
        if(buf.length<8+len)return;
        let msg;
        try{msg=JSON.parse(buf.subarray(8,8+len).toString())}catch{return s.destroy()}
        buf=buf.subarray(8+len);
        if(op===2 || msg?.evt==='ERROR')return s.destroy();
        if(op===3)send(4,msg);
        if(op===1 && msg?.evt==='READY'){
          connected=ready=true;s.setTimeout(0);flush();
        }
      }
    });
    s.on('close',()=>{
      if(s!==socket)return;
      clearTimeout(timer);timer=null;socket=null;ready=false;last='';
      if(!activity)return;
      if(!connected && index<9)connect(index+1);
      else timer=setTimeout(()=>{timer=null;connect()},30000);
    });
  }
  function clear(){
    activity=null;clearTimeout(timer);timer=null;
    if(ready)send(1,{cmd:'SET_ACTIVITY',args:{pid:process.pid,activity:null},nonce:String(++nonce)});
    const s=socket;socket=null;ready=false;last='';
    if(s){s.end();s.setTimeout(1000,()=>s.destroy())}
  }
  function update(value){
    if(!configured || !value)return clear();
    if(![value.details,value.state].every(x=>typeof x==='string'&&x.length>=2&&Buffer.byteLength(x)<=128))return;
    activity={details:value.details,state:value.state,timestamps:{start}};
    if(!socket&&!timer)connect();
    flush();
  }
  return {configured,update,clear};
}
module.exports=presence;
