// YWWIN points server: no dependencies. Run: node server.js   (needs Node 16+)
// Env: PORT (8787), DB (./ywwin-db.json), ADMIN_KEY (change it!)
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||8787,DB=process.env.DB||'./ywwin-db.json',ADMIN=process.env.ADMIN_KEY||'change-me';
const DAILY={play:120,bonus:150},MAX_REQ=70;      // anti-cheat limits per player per day / per request
let db={players:{},orders:[]};try{db=JSON.parse(fs.readFileSync(DB,'utf8'))}catch(e){}
const save=()=>{fs.writeFileSync(DB+'.tmp',JSON.stringify(db));fs.renameSync(DB+'.tmp',DB)};
const day=()=>new Date().toISOString().slice(0,10);
const send=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type,Authorization','Access-Control-Allow-Methods':'GET,POST,OPTIONS'});res.end(JSON.stringify(obj))};
const body=req=>new Promise(r=>{let d='';req.on('data',c=>{d+=c;if(d.length>1e5)req.destroy()});req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch(e){r({})}})});
const who=req=>{const t=(req.headers.authorization||'').replace('Bearer ','');return Object.values(db.players).find(p=>p.token===t)};
const view=p=>({name:p.name,balance:p.balance,lifetime:p.lifetime,earnedToday:(p.day===day()?p.earned.play:0)});
const roll=p=>{if(p.day!==day()){p.day=day();p.earned={play:0,bonus:0}}};
const MIME={'.html':'text/html','.js':'text/javascript','.mp4':'video/mp4','.png':'image/png'};
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://x'),p=u.pathname;
 if(req.method==='OPTIONS')return send(res,204,{});
 try{
 if(p==='/api/login'&&req.method==='POST'){const b=await body(req),name=String(b.name||'').trim().slice(0,20);if(!name)return send(res,400,{error:'name required'});
  let pl=db.players[name.toLowerCase()];if(!pl){pl=db.players[name.toLowerCase()]={name,token:crypto.randomBytes(16).toString('hex'),balance:0,lifetime:0,day:day(),earned:{play:0,bonus:0}};save();return send(res,200,{token:pl.token,...view(pl)})}
  if(b.token!==pl.token)return send(res,409,{error:'name taken'});roll(pl);return send(res,200,{token:pl.token,...view(pl)})}
 if(p==='/api/leaderboard'){return send(res,200,{top:Object.values(db.players).sort((a,b)=>b.lifetime-a.lifetime).slice(0,20).map(x=>({name:x.name,points:x.lifetime}))})}
 if(p.startsWith('/api/')){const pl=who(req);if(!pl)return send(res,401,{error:'login first'});roll(pl);
  if(p==='/api/me')return send(res,200,view(pl));
  const b=await body(req),n=Math.floor(Number(b.amount));
  if(p==='/api/earn'){const k=b.reason==='bonus'?'bonus':'play';if(!(n>0)||n>MAX_REQ)return send(res,400,{error:'bad amount',...view(pl)});
   const g=Math.max(0,Math.min(n,DAILY[k]-pl.earned[k]));pl.earned[k]+=g;pl.balance+=g;pl.lifetime+=g;save();return send(res,200,{granted:g,...view(pl)})}
  if(p==='/api/spend'){if(!(n>0)||pl.balance<n)return send(res,402,{error:'insufficient',...view(pl)});pl.balance-=n;save();return send(res,200,view(pl))}
  if(p==='/api/redeem'){const cost=Math.floor(Number(b.cost));if(!(cost>0)||pl.balance<cost)return send(res,402,{error:'insufficient',...view(pl)});pl.balance-=cost;const code=crypto.randomBytes(4).toString('hex').toUpperCase();db.orders.push({code,player:pl.name,item:String(b.item||'').slice(0,40),cost,time:new Date().toISOString(),fulfilled:false});save();return send(res,200,{code,...view(pl)})}
 }
 if(p==='/admin/orders'){if(u.searchParams.get('key')!==ADMIN)return send(res,403,{error:'forbidden'});return send(res,200,{orders:db.orders})}
 let f=path.join(__dirname,'public',p==='/'?'index.html':p);if(!f.startsWith(path.join(__dirname,'public'))||!fs.existsSync(f))return send(res,404,{error:'not found'});
 res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
 }catch(e){send(res,500,{error:'server error'})}
}).listen(PORT,()=>console.log('YWWIN points server on :'+PORT));
