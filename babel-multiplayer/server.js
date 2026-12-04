const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000,MAX=40,PIN_CAP=2000;
const page=fs.readFileSync(path.join(__dirname,'public','index.html'));
const server=http.createServer((req,res)=>{
  const u=req.url.split('?')[0];
  if(u==='/healthz'){res.writeHead(200);return res.end('ok')}
  if(u==='/'||u==='/index.html'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(page)}
  res.writeHead(404);res.end('not found');
});
const wss=new WebSocketServer({server,maxPayload:16*1024});
const players=new Map(),pins=new Map();let nextId=1;
const num=(v,lim=1e6)=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<lim;
const pub=m=>({id:m.id,n:m.n,h:m.h});
const KEYRE=/^-?\d+\.-?\d+\.-?\d+\.\d\.\d\.\d+\|\d+$/;
function bc(o,except){const s=JSON.stringify(o);for(const[id,p]of players)if(id!==except&&p.ws.readyState===1)p.ws.send(s)}
wss.on('connection',ws=>{
  if(players.size>=MAX){ws.close(1013,'full');return}
  const id=nextId++,me={id,n:'Wanderer',h:Math.random(),hi:false};let cnt=0;ws.isAlive=true;
  const tick=setInterval(()=>cnt=0,1000);
  ws.on('pong',()=>ws.isAlive=true);
  ws.on('message',raw=>{
    if(++cnt>80)return;let m;try{m=JSON.parse(raw)}catch{return}
    if(!m||typeof m!=='object')return;
    if(m.t==='hi'){
      if(me.hi)return;me.hi=true;
      me.n=String(m.n||'').replace(/[^\w \-]/g,'').slice(0,16)||'Wanderer';
      if(num(m.h,10))me.h=Math.abs(m.h)%1;
      players.set(id,{ws,me});
      ws.send(JSON.stringify({t:'w',id,ps:[...players.values()].filter(p=>p.me.id!==id).map(p=>pub(p.me)),pins:Object.fromEntries(pins)}));
      bc({t:'j',p:pub(me)},id);
    }else if(!me.hi)return;
    else if(m.t==='p'&&num(m.x)&&num(m.y)&&num(m.z)&&num(m.yw,100)){
      bc({t:'p',id,x:m.x,y:m.y,z:m.z,yw:m.yw},id);
    }else if(m.t==='pin'&&typeof m.k==='string'&&KEYRE.test(m.k)&&m.v&&typeof m.v.t==='string'&&/^[a-z ,.]{1,3000}$/.test(m.v.t)&&Number.isInteger(m.v.o)&&m.v.o>=0&&m.v.o+m.v.t.length<=3200){
      if(!pins.has(m.k)&&pins.size>=PIN_CAP)pins.delete(pins.keys().next().value);
      const v={t:m.v.t,o:m.v.o};pins.set(m.k,v);bc({t:'n',k:m.k,v},id);
    }
  });
  ws.on('close',()=>{clearInterval(tick);if(players.delete(id))bc({t:'l',id})});
});
setInterval(()=>{for(const[,p]of players){if(!p.ws.isAlive)p.ws.terminate();else{p.ws.isAlive=false;p.ws.ping()}}},30000);
server.listen(PORT,()=>console.log('Library of Babel on :'+PORT));
