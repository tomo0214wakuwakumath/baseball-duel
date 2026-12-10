const A=[['スイング',1,'単打50% / S50%','hit50'],['コンタクト',3,'単打95% / 二塁打2% / S3%','contact'],['まぐれ',4,'単打90% / HR10%','lucky'],['ロシアンルーレット',5,'単打 / HR（初期10%）','roulette'],['好球必打',5,'単打50% / 二塁打50%','good'],['二塁打',6,'二塁打','double'],['クラッチ',6,'二塁打50% / HR50%・得点圏','clutch'],['フルスイング',8,'HR70% / S30%','full'],['スラッガー',8,'二塁打60% / 三塁打40%','slug'],['ホームラン',12,'HR','hr'],['盗塁',3,'一塁→二塁（二塁空き）・S','steal',1],['バント',3,'全走者1進塁・打者アウト','bunt',1],['一球待て',3,'ストライク','strike',1],['ベンチクリアリング',7,'双方コスト0・S','reset',1],['クラッシュ',15,'HR','hr',1],['ミート打ち',2,'単打75% / S25%','meet'],['流し打ち',2,'単打50% / 二塁打10% / S40%','opposite']];
const D=[['釣り球',2,'2B50% / S50%','bait'],['イーファス',2,'アウト20% / S30% / B50%','eephus'],['全力投球',3,'ストライク','strike'],['緩急',3,'2S50% / B50%','tempo'],['内角責め',3,'アウト50% / 死球50%','inside'],['揺れるナックル',3,'アウト率初期20%・使用で上昇','knuckle'],['フライボール',4,'アウト','out'],['キレある変化球',5,'アウト70% / 2S30%','break'],['併殺',6,'一塁走者と打者アウト','dp'],['決め球',6,'2ストライク','s2'],['ギャンブルシフト',6,'一塁あり:併殺50% / なし:アウト70%・他B','shift'],['打たせて取る',8,'一塁あり併殺 / なしアウト','ground'],['敬遠',1,'四球','walk',1],['牽制',2,'最も一塁側の走者アウト10%','pick',1],['カーブ',4,'ストライク','strike',1],['ベンチクリアリング',7,'双方コスト0・S','reset',1]];
const fixed=[['見送り',0,'ボール（同コストはS）','ball'],['ストレート',0,'ストライク','strike']];
const rand=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function player(ds){return {cost:30,hand:ds.map(shuffle),r:10,k:20}}function engine(g){
const att=()=>g.half?1-g.first:g.first;function legal(c,p){return p.cost>=c[1]*10&&(!['clutch','steal','bunt','dp','pick'].includes(c[3])||({clutch:g.bases[1]||g.bases[2],steal:g.bases[0]&&!g.bases[1],bunt:g.bases.some(Boolean),dp:g.bases[0],pick:g.bases.some(Boolean)})[c[3]])}function options(i){let t=att()===i?0:1;return [fixed[t],...g.p[i].hand[t].slice(0,4).map(j=>[A,D][t][j])]}function add(n){g.scores[att()]+=n}function clear(){g.b=g.s=0}function out(n=1){g.o=Math.min(3,g.o+n);clear()}function strikes(n=1){g.s+=n;if(g.s>=3)out()}function balls(n=1){g.b+=n;if(g.b>=4)walk()}function hit(n){let b=[false,false,false];for(let i=0;i<3;i++)if(g.bases[i]){if(i+n>=3)add(1);else b[i+n]=true}if(n===4)add(1);else b[n-1]=true;g.bases=b;clear()}function walk(){if(g.bases[0]){if(g.bases[1]){if(g.bases[2])add(1);g.bases[2]=true}g.bases[1]=true}g.bases[0]=true;clear()}function dp(){g.bases[0]=false;out(2)}function effect(c,p,r=rand()){let e=c[3];const H=n=>{hit(n);return ['','単打！','二塁打！','三塁打！','本塁打！'][n]},S=(n=1)=>{let k=g.s+n;strikes(n);return k>=3?'三振！':n===2?'2ストライク':'ストライク'},B=(n=1)=>{let k=g.b+n;balls(n);return k>=4?'四球！':n===2?'2ボール':'ボール'},O=()=>{out();return 'アウト！'},DP=()=>{dp();return '併殺！'},W=(n='四球！')=>{walk();return n};switch(e){case 'hit50':return r<.5?H(1):S();case 'contact':return r<.95?H(1):r<.97?H(2):S();case 'meet':return r<.75?H(1):S();case 'opposite':return r<.5?H(1):r<.6?H(2):S();case 'lucky':return H(r<.1?4:1);case 'roulette':if(r<p.r/100){p.r=10;return H(4)}return H(1);case 'good':return H(r<.5?1:2);case 'double':return H(2);case 'clutch':return H(r<.5?2:4);case 'full':return r<.7?H(4):S();case 'slug':return H(r<.6?2:3);case 'hr':return H(4);case 'steal':g.bases[0]=false;g.bases[1]=true;return '盗塁成功・'+S();case 'bunt':if(g.o<2){if(g.bases[2])add(1);g.bases=[false,g.bases[0],g.bases[1]];out();return 'バント・走者進塁'}out();return 'バント・3アウト';case 'reset':g.p.forEach(x=>x.cost=0);return 'コストリセット・'+S();case 'bait':return r<.5?B(2):S();case 'eephus':return r<.2?O():r<.5?S():B();case 'tempo':return r<.5?S(2):B();case 'inside':return r<.5?O():W('死球！');case 'knuckle':if(r<p.k/100){p.k=20;return O()}return B();case 'out':return O();case 'break':return r<.7?O():S(2);case 'dp':return DP();case 's2':return S(2);case 'shift':return g.bases[0]?(r<.5?DP():B()):(r<.7?O():B());case 'ground':return g.bases[0]?DP():O();case 'walk':return W();case 'pick':if(r<.1){g.bases[g.bases.findIndex(Boolean)]=false;g.o++;if(g.o>=3)clear();return '牽制アウト！'}return '牽制セーフ';case 'ball':return B();default:return S()}}function probabilities(c,p){
 const map={
 hit50:[[50,'単打'],[50,'ストライク']],contact:[[95,'単打'],[2,'二塁打'],[3,'ストライク']],meet:[[75,'単打'],[25,'ストライク']],opposite:[[50,'単打'],[10,'二塁打'],[40,'ストライク']],lucky:[[10,'本塁打'],[90,'単打']],roulette:[[p.r,'本塁打'],[100-p.r,'単打']],good:[[50,'単打'],[50,'二塁打']],clutch:[[50,'二塁打'],[50,'本塁打']],full:[[70,'本塁打'],[30,'ストライク']],slug:[[60,'二塁打'],[40,'三塁打']],bait:[[50,'2ボール'],[50,'ストライク']],eephus:[[20,'アウト'],[30,'ストライク'],[50,'ボール']],tempo:[[50,'2ストライク'],[50,'ボール']],inside:[[50,'アウト'],[50,'死球']],knuckle:[[p.k,'アウト'],[100-p.k,'ボール']],break:[[70,'アウト'],[30,'2ストライク']],shift:g.bases[0]?[[50,'併殺'],[50,'ボール']]:[[70,'アウト'],[30,'ボール']],pick:[[10,'牽制アウト'],[90,'牽制セーフ']]
 };return (map[c[3]]||[]).filter(x=>x[0]>0);
}
function drawInfo(parts,r){
 let sum=0,chosen=parts.length-1;
 for(let i=0;i<parts.length;i++){sum+=parts[i][0];if(r*100<sum){chosen=i;break}}
 return {parts,chosen,angle:1440+360-r*360};
}
function resolvePlay(i,j,a,b,r){let cs=[a,b],oldR=g.p.map(p=>p.r),oldK=g.p.map(p=>p.k),before=g.scores.slice(),oldO=g.o;let w=Number(!!a[4])-Number(!!b[4])||a[1]-b[1];w=Math.sign(w);g.p.forEach((p,k)=>{p.cost-=cs[k][1]*10;if(w===0||(w===1?k===1:k===0))p.cost+=cs[k][1];let idx=[i,j][k],t=att()===k?0:1;if(idx){let h=p.hand[t];[h[idx-1],h[4]]=[h[4],h[idx-1]]}});let msg='',result='';if(!w){result=g.s===2?'三振！':'ストライク';strikes();msg='同コスト・'+result}else {let k=w===1?0:1;result=effect(cs[k],g.p[k],r);msg=(k?'CPU':'あなた')+'のカード発動 '+result}g.last.phase='resolved';g.last.w=w;g.last.result=result;g.p.forEach((p,k)=>{if(cs[k][3]==='roulette'&&!(w!==0&&(w===1?0:1)===k&&msg.includes('本塁打')))p.r=Math.min(100,oldR[k]+10);if(cs[k][3]==='knuckle'&&!(w!==0&&(w===1?0:1)===k&&msg.includes('アウト！')))p.k=Math.min(100,oldK[k]+10);p.cost=Math.min(150,p.cost+30)});g.turn++;if(g.publicUsed){for(let k=0;k<2;k++){let t=att()===k?0:1;let u=g.publicUsed[k][t];u[cs[k][0]]=(u[cs[k][0]]||0)+1;g.lastUsed[k][t]=cs[k][1]>0?cs[k][0]:g.lastUsed[k][t]}}g.log.unshift(`${g.turn}. あなた ${a[0]}(${a[1]}) / CPU ${b[0]}(${b[1]}) → ${msg} ｜${g.scores[0]}–${g.scores[1]} / ${g.o}アウト B${g.b} S${g.s}`);if(g.half&&g.scores[att()]>g.scores[1-att()])g.over=true;else if(g.o>=3){if(g.half){if(g.scores[0]!==g.scores[1])g.over=true;else{g.inning++;g.half=0}}else{if(g.scores[1-att()]>g.scores[att()])g.over=true;else g.half=1}if(!g.over){g.o=0;clear();g.bases=[false,false,false]}}g.pending=false;}
return {att,legal,options,probabilities,drawInfo,resolvePlay}}
const TURN_MS=30000, TTL=86400000,headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const error=(msg,status=400)=>json({error:msg},status);
function validDeck(d){return Array.isArray(d)&&d.length===2&&d.every((x,t)=>Array.isArray(x)&&x.length===5&&new Set(x).size===5&&x.every(i=>Number.isInteger(i)&&i>=0&&i<[A,D][t].length))}
function freshGame(d0,d1){return {p:[player(d0),player(d1)],first:rand()<.5?0:1,half:0,inning:1,scores:[0,0],bases:[false,false,false],b:0,s:0,o:0,log:[],over:false,turn:0}}
function snapshot(room,i){
 const g=room.game,base={code:room.code,you:i,players:room.players.map(p=>({name:p.name})),ready:room.moves.map(x=>x!==null),expires:room.expires,started:!!g,deadline:room.deadline||null,serverNow:Date.now(),timeLimit:TURN_MS};
 if(!g)return base;
 const last=g.last?{...g.last,probs:g.last.probs.map((p,k)=>({r:g.last.cards[k][3]==='roulette'?p.r:10,k:g.last.cards[k][3]==='knuckle'?p.k:20}))}:null;
 return {...base,game:{first:g.first,half:g.half,inning:g.inning,scores:g.scores,bases:g.bases,b:g.b,s:g.s,o:g.o,over:g.over,turn:g.turn,ending:g.ending||null,p:g.p.map((p,k)=>k===i?{cost:p.cost,hand:p.hand,r:p.r,k:p.k}:{cost:p.cost}),last,events:room.events.slice(0,40)}};
}
const cleanName=s=>typeof s==='string'?s.trim().slice(0,16)||'プレイヤー':'プレイヤー';
const validToken=t=>typeof t==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(t);
export class MatchRoom {
 constructor(ctx){this.ctx=ctx;this.sql=ctx.storage.sql;this.sql.exec('CREATE TABLE IF NOT EXISTS room (id INTEGER PRIMARY KEY, data TEXT NOT NULL)')}
 load(){let rows=this.sql.exec('SELECT data FROM room WHERE id=1').toArray();return rows.length?JSON.parse(rows[0].data):null}
 save(r){this.sql.exec('INSERT INTO room(id,data) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data',JSON.stringify(r))}
 async schedule(r){await this.ctx.storage.setAlarm(r.game&&!r.game.over&&r.deadline?Math.min(r.expires,r.deadline):r.expires)}
 expireTurn(r){if(!r.game||r.game.over||!r.deadline||Date.now()<r.deadline)return false;const missing=r.moves.map(x=>x===null);if(!missing.some(Boolean))return false;r.game.over=true;r.game.ending={reason:'timeout',winner:missing[0]&&missing[1]?null:missing[0]?1:0};r.deadline=null;this.save(r);return true}
 async alarm(){const r=this.load();if(!r)return;if(r.expires<=Date.now()){this.sql.exec('DELETE FROM room');return}this.expireTurn(r);await this.schedule(r)}
 async fetch(request){
  let q;try{const raw=await request.text();if(raw.length>10000)return error('リクエストが大きすぎます',413);q=JSON.parse(raw)}catch{return error('無効なリクエスト')}
  if(!q||typeof q!=='object')return error('無効なリクエスト');
  let room=this.load();if(room&&room.expires<=Date.now()){this.sql.exec('DELETE FROM room');room=null}
  if(q.action==='create'){
   if(room)return error('ルーム番号が重複しました',409);
   if(!validDeck(q.deck)||!validToken(q.token))return error('デッキまたは接続情報が不正です');
   room={code:q.code,expires:Date.now()+TTL,players:[{name:cleanName(q.name),token:q.token,deck:q.deck}],game:null,moves:[null,null],events:[]};
   this.save(room);await this.ctx.storage.setAlarm(room.expires);return json(snapshot(room,0));
  }
  if(!room)return error('ルームが見つからないか、有効期限が切れています',404);
  let i=room.players.findIndex(p=>p.token===q.token);
  if(q.action==='join'&&i<0){
   if(room.players.length>=2)return error('このルームは満員です',409);
   if(!validDeck(q.deck)||!validToken(q.token))return error('デッキまたは接続情報が不正です');
   room.players.push({name:cleanName(q.name),token:q.token,deck:q.deck});i=1;
   room.game=freshGame(room.players[0].deck,room.players[1].deck);room.deadline=Date.now()+TURN_MS;this.save(room);await this.schedule(room);return json(snapshot(room,i));
  }
  if(i<0)return error('接続情報が無効です',403);
  if(room.game&&!room.game.over&&!room.deadline){room.deadline=Date.now()+TURN_MS;this.save(room);await this.schedule(room)}
  if(this.expireTurn(room)){await this.schedule(room);return json(snapshot(room,i))}
  if(q.action==='state'||q.action==='join')return json(snapshot(room,i));
  if(q.action!=='play')return error('不明な操作です');
  let g=room.game;if(g?.over)return json(snapshot(room,i));if(!g)return error('対戦中ではありません',409);
  if(q.turn!==g.turn||room.moves[i]!==null)return json(snapshot(room,i));
  let e=engine(g),card=e.options(i)[q.index];
  if(!Number.isInteger(q.index)||q.index<0||q.index>4||!card||!e.legal(card,g.p[i]))return error('このカードは使用できません');
  room.moves[i]=q.index;
  if(room.moves.every(x=>x!==null)){
   const [a,b]=room.moves,cs=[e.options(0)[a],e.options(1)[b]],side=e.att(),w=Math.sign(Number(!!cs[0][4])-Number(!!cs[1][4])||cs[0][1]-cs[1][1]),r=rand(),k=w===1?0:1;
   const parts=w?e.probabilities(cs[k],g.p[k]):[];
   g.last={phase:'reveal',cards:cs,roles:[side===0?0:1,side===1?0:1],probs:g.p.map(p=>({r:p.r,k:p.k})),turn:g.turn+1};
   if(parts.length>1)g.last.draw=e.drawInfo(parts,r);
   e.resolvePlay(a,b,...cs,r);
   room.events.unshift({turn:g.turn,cards:cs.map(c=>({name:c[0],cost:c[1]})),w,result:g.last.result,scores:g.scores.slice()});
   room.events=room.events.slice(0,80);g.log=[];room.moves=[null,null];room.deadline=g.over?null:Date.now()+TURN_MS+(parts.length>1?3850:2500)+1500;
  }
  this.save(room);await this.schedule(room);return json(snapshot(room,i));
 }
}
const allowed='https://tomo0214wakuwakumath.github.io';
function cors(r,origin){const h=new Headers(r.headers);if(origin===allowed){h.set('Access-Control-Allow-Origin',origin);h.set('Vary','Origin')}h.set('Access-Control-Allow-Methods','POST, GET, OPTIONS');h.set('Access-Control-Allow-Headers','Content-Type');return new Response(r.body,{status:r.status,headers:h})}
export default {async fetch(request,env){
 const origin=request.headers.get('Origin'),u=new URL(request.url);
 if(request.method==='OPTIONS')return cors(new Response(null,{status:204}),origin);
 if(request.method==='GET'&&u.pathname==='/')return cors(json({game:'BASEBALL TACTICS',online:true,version:2,timeLimit:TURN_MS}),origin);
 if(request.method!=='POST')return cors(error('Method not allowed',405),origin);
 let q;try{const raw=await request.text();if(raw.length>10000)return cors(error('Request too large',413),origin);q=JSON.parse(raw)}catch{return cors(error('Invalid JSON'),origin)}
 if(!q||typeof q!=='object')return cors(error('Invalid JSON'),origin);
 const send=(code,body)=>env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(new Request('https://room.internal/',{method:'POST',body:JSON.stringify(body)}));
 try{
  if(u.pathname==='/create'){
   for(let j=0;j<5;j++){let code=String(Math.floor(rand()*900000)+100000),r=await send(code,{...q,action:'create',code});if(r.status!==409)return cors(r,origin)}
   return cors(error('ルーム作成に失敗しました。もう一度試してください',503),origin);
  }
  const m=u.pathname.match(/^\/room\/([0-9]{6})$/);
  if(!m||!['join','state','play'].includes(q.action))return cors(error('Not found',404),origin);
  return cors(await send(m[1],q),origin);
 }catch{return cors(error('対戦サーバーでエラーが発生しました',500),origin)}
}};
