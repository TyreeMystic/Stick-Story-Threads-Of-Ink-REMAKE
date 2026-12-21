// Run with node tools/test_discord.cjs. No connection to a real Discord profile.
const assert=require('node:assert/strict');
const net=require('node:net'),{EventEmitter}=require('node:events');
const create=require('../app/discord');
const client=new EventEmitter(),frames=[];
client.setTimeout=()=>{};
client.end=()=>client.emit('close');
client.write=b=>{
 assert.equal(b.readUInt32LE(4),b.length-8);
 frames.push([b.readUInt32LE(),JSON.parse(b.subarray(8).toString())]);
};
const original=net.createConnection;
net.createConnection=()=>client;
try{
 const rpc=create('1584567210226221170');
 const status={details:'Hold the Line',state:'Fighting the Hound'};
 rpc.update(status);
 client.emit('connect');
 assert.deepEqual(frames.shift(),[0,{v:1,client_id:'1584567210226221170'}]);
 const ready=Buffer.from('{"evt":"READY"}'),header=Buffer.alloc(8);
 header.writeUInt32LE(1);header.writeUInt32LE(ready.length,4);
 client.emit('data',header.subarray(0,5));
 client.emit('data',Buffer.concat([header.subarray(5),ready]));
 const [op,msg]=frames.shift();
 assert.equal(op,1);
 assert.equal(msg.cmd,'SET_ACTIVITY');
 assert.equal(msg.args.activity.details,status.details);
 assert.equal(msg.args.activity.state,status.state);
 rpc.update(status);
 rpc.update({...status,state:'Paused'});
 assert.equal(frames.length,0);
 rpc.clear();
 assert.equal(frames.shift()[1].args.activity,null);
 console.log('Handshake, activity, throttling and clearing passed');
}finally{net.createConnection=original}
