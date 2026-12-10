// Kurslauf 2: Spiellogik
{
const LW = window.LightweightCharts;
const {ASSETS, CATS, CATN, TITLES, LEVS, THEMES, BONUS, PHASES, NEWS, SPECIAL, MACRO, MISSIONS, DAILY, ACH, TIPS, SHOP, BOOST, WHEEL, LEAGUES, BOTS, CAREER, WEEKLY, AVATARS} = window.KD;
const $ = id => document.getElementById(id);
const TPC = 5, DAYLEN = 120, START = 10000, FEE = 0.0005, KEEP = 480;
const SYMS = Object.keys(ASSETS);
const EVENTS = {
  hexe:{n:'Großer Verfallstag', i:'🧙', d:'Alle Kurse schwanken fast doppelt so stark. Dafür gibt es heute doppelte XP!', vf:{aktie:1.7,krypto:1.7,rohstoff:1.7}, xp:2},
  krypto:{n:'Krypto-Wahnsinn', i:'🪙', d:'Kryptowerte drehen völlig durch, und es gibt viel mehr Krypto-News.', vf:{krypto:2.1}, news:2, cat:'krypto', xp:1.25},
  rally:{n:'Rohstoff-Rally', i:'🛢️', d:'Rohstoffe sind heute heiß begehrt und neigen stark nach oben.', bias:{rohstoff:2.2}, xp:1.25},
  crash:{n:'Schwarzer Tag', i:'🌩️', d:'Nervöse Märkte: Aktien rutschen ab, Flash-Crashs sind viel wahrscheinlicher. Short-Händler freuen sich.', bias:{aktie:-1.8}, crash:12, xp:1.5},
  flut:{n:'Nachrichtenflut', i:'📰', d:'Heute jagt eine Meldung die nächste. Perfekt für News-Trader.', news:3, xp:1.25},
  tech:{n:'Tech-Tag', i:'💻', d:'Zukunftsaktien sind gefragt: Nova, Qubit, Pixel, Velo und Aura neigen nach oben.', only:['NOVA','QBIT','PIXL','VELO','AURA'], bias:{aktie:2}, xp:1.25}
};
const evt = () => S&&S.event&&S.event.day===S.day ? EVENTS[S.event.id] : null;
const CARD_T = [[3,'Bronze','#cd7f32',500],[10,'Silber','#c0c0c0',1500],[25,'Gold','#f5c542',4000],[60,'Diamant','#7ad7ff',10000]];
const TFS = [[1,'1m'],[5,'5m'],[15,'15m']];
const SPEEDS = [[0.5,'Langsam'],[1,'Normal'],[2,'Schnell'],[4,'Turbo']];
const CTYPES = [['candle','Kerzen'],['line','Linie'],['area','Fläche']];

const fmtE = (v,d=2) => v.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d})+' €';
const fmtP = (v,sym) => v.toLocaleString('de-DE',{minimumFractionDigits:ASSETS[sym].dec,maximumFractionDigits:ASSETS[sym].dec});
const sgn = (v,d=2) => (v>=0?'+':'')+v.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
const gauss = () => { let u=0,v=0; while(!u)u=Math.random(); while(!v)v=Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
const pick = a => a[Math.floor(Math.random()*a.length)];
const levelOf = xp => Math.floor(Math.sqrt(xp/60))+1;
const xpFor = l => 60*(l-1)**2;
const titleOf = l => TITLES[Math.min(l-1,TITLES.length-1)];
const hhmm = t => { const d=new Date(t*1000); return String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0'); };
const today = (off=0) => { const d=new Date(); d.setDate(d.getDate()+off); return d.toLocaleDateString('sv-SE'); };
const hash = s => { let h=2166136261; for(const c of s){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; };
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lvl = () => levelOf(S.xp);
const unlocked = sym => lvl() >= ASSETS[sym].lvl;
const maxLev = () => LEVS.filter(([,l])=>lvl()>=l).pop()[0];

let S;
const R = {h:{}, timer:null, draws:[], posLines:[], pending:null, mode:null, lastBarT:null, shock:{}, live:false, cat:'all', queue:[], overClosable:false, seenNews:0, eqShown:null, busyAch:false};

/* ---------- Ton ---------- */
let AC=null;
function ac(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(AC&&AC.state==='suspended') AC.resume(); return AC; }
function tone(f, dur=.12, type='sine', vol=.12, at=0, f2=null){
  const a=ac(); if(!a) return; const t=a.currentTime+at, o=a.createOscillator(), g=a.createGain();
  o.type=type; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+.012); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t+dur+.02);
}
const SND = {
  tap:()=>tone(900,.04,'triangle',.05),
  buy:()=>{ tone(523,.09,'triangle',.12); tone(784,.14,'triangle',.12,.07); },
  sell:()=>{ tone(784,.09,'triangle',.12); tone(523,.14,'triangle',.12,.07); },
  win:()=>{ [659,784,1047].forEach((f,i)=>tone(f,.16,'sine',.13,i*.07)); tone(2093,.25,'sine',.04,.21); },
  loss:()=>{ tone(220,.22,'sawtooth',.05,0,140); },
  news:()=>{ tone(1175,.08,'square',.05); tone(1175,.08,'square',.05,.12); tone(1568,.14,'square',.05,.24); },
  level:()=>{ [523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.22,'triangle',.11,i*.08)); },
  ach:()=>{ [1319,1760,2093,2637].forEach((f,i)=>tone(f,.18,'sine',.08,i*.06)); },
  bell:()=>{ tone(1046,1.4,'sine',.14); tone(1568,1.0,'sine',.05); tone(2093,.7,'sine',.03); },
  crash:()=>{ tone(440,.6,'sawtooth',.07,0,80); },
  coin:()=>{ tone(988,.07,'square',.06); tone(1319,.2,'square',.06,.07); }
};
function snd(n){ if(S&&S.snd===false) return; try{ SND[n]&&SND[n](); }catch(e){} }
const buzz = (ms=12) => { if(S&&S.vib===false) return; try{ window.Android?.haptic?.(ms); }catch(e){} };

/* ---------- Konfetti ---------- */
const fx=$('fx'), fctx=fx.getContext('2d'); let parts=[], fxOn=false;
function confetti(n=140){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  fxPrep();
  const cols=['acc','acc2','up','gold','down'].map(col);
  for(let i=0;i<n;i++) parts.push({x:innerWidth/2+(Math.random()-.5)*80, y:innerHeight*.45, vx:(Math.random()-.5)*14, vy:-Math.random()*16-4, r:Math.random()*6.28, vr:(Math.random()-.5)*.4, w:6+Math.random()*6, h:4+Math.random()*4, c:pick(cols), life:120+Math.random()*60});
  if(!fxOn){ fxOn=true; requestAnimationFrame(fxLoop); }
}
function fxPrep(){ const dpr=devicePixelRatio||1; if(fx.width!==Math.round(innerWidth*dpr)){ fx.width=innerWidth*dpr; fx.height=innerHeight*dpr; fctx.setTransform(dpr,0,0,dpr,0,0); } }
function coinBurst(n=10, from){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  fxPrep(); const src=(from||$('buy')).getBoundingClientRect(), dst=$('hdrEq').getBoundingClientRect(), gold=col('gold');
  for(let i=0;i<n;i++){ const x0=src.left+src.width*Math.random(), y0=src.top+src.height*Math.random();
    parts.push({coin:true, x0, y0, x1:dst.left+40+Math.random()*30, y1:dst.top+dst.height/2, cx:x0+(Math.random()-.5)*240, cy:Math.min(y0,dst.top)-60-Math.random()*120, t:-i*0.035, sp:.028+Math.random()*.01, r:Math.random()*6, c:gold, life:999}); }
  if(!fxOn){ fxOn=true; requestAnimationFrame(fxLoop); }
}
function floatPl(v, sym){
  if(sym!==S.sym||curTab!=='trade') return; const e=document.createElement('div'); e.className='floatpl '+(v>=0?'up':'down'); e.textContent=sgn(v,0)+' €';
  e.style.top=(30+Math.random()*30)+'%'; $('main').append(e); setTimeout(()=>e.remove(),1700);
}
function shake(){ const a=document.querySelector('.app'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); buzz(50); }
function ticker(){
  const items=S.news.slice(0,8).map(n=>`<span class="${n.dir>0?'u':n.dir<0?'d':''}">${n.dir>0?'▲':n.dir<0?'▼':'◆'}</span> <b>${hhmm(n.t)}</b> ${esc(n.txt)}`);
  const el=$('tickerIn'); if(!items.length){ $('ticker').classList.add('off'); return; } $('ticker').classList.remove('off');
  const html=items.join('&nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;'); if(el.dataset.h===html) return; el.dataset.h=html; el.innerHTML=html;
  el.style.setProperty('--dur', Math.max(20, html.length/14)+'s'); el.style.animation='none'; void el.offsetWidth; el.style.animation='';
}
function fxLoop(){
  fctx.clearRect(0,0,innerWidth,innerHeight);
  parts=parts.filter(p=>p.coin?p.life>0:(p.life-->0&&p.y<innerHeight+20));
  for(const p of parts){
    if(p.coin){ p.t+=p.sp; if(p.t>=1){ p.life=0; if(!R.coinTick||performance.now()-R.coinTick>45){ R.coinTick=performance.now(); tone(1800+Math.random()*600,.04,'square',.025); } continue; }
      const e=p.t<.5?2*p.t*p.t:1-(-2*p.t+2)**2/2, x=(1-e)**2*p.x0+2*(1-e)*e*p.cx+e*e*p.x1, y=(1-e)**2*p.y0+2*(1-e)*e*p.cy+e*e*p.y1, r=7*(1-.4*e);
      fctx.save(); fctx.translate(x,y); fctx.scale(Math.abs(Math.cos(p.t*9+p.r)),1); fctx.beginPath(); fctx.arc(0,0,r,0,7); fctx.fillStyle=p.c; fctx.fill(); fctx.lineWidth=2; fctx.strokeStyle='rgba(120,80,0,.6)'; fctx.stroke(); fctx.restore(); continue; }
    p.vy+=.45; p.vx*=.99; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; fctx.save(); fctx.translate(p.x,p.y); fctx.rotate(p.r); fctx.fillStyle=p.c; fctx.globalAlpha=Math.min(1,p.life/40); fctx.fillRect(-p.w/2,-p.h/2,p.w,p.h); fctx.restore(); }
  if(parts.length) requestAnimationFrame(fxLoop); else { fxOn=false; fctx.clearRect(0,0,innerWidth,innerHeight); }
}

/* ---------- Kursmodell ---------- */
function newGen(sym){ const a=ASSETS[sym]; return {p:a.p, mu:0, left:0, vf:1, nmu:0, nleft:0}; }
function phase(){ return PHASES.find(p=>p.id===S.mphase)||PHASES[0]; }
function newCandle(sym, t){
  const g=S.gen[sym], a=ASSETS[sym];
  if(g.left--<=0){ const r=Math.random(); g.mu = (r<.35?-1:r<.7?1:0)*a.vol*(0.1+Math.random()*0.3); g.left = 25+Math.floor(Math.random()*60); }
  g.vf = Math.min(2.2, Math.max(.6, g.vf*.96 + .04 + (Math.random()<.01?1:0)));
  if(g.nleft>0){ g.nleft--; if(g.nleft===0){ g.nmu=0; } }
  let o=g.p;
  if(Math.random()<.004){ g.p*=Math.exp((Math.random()<.5?-1:1)*a.vol*(3+Math.random()*4)); }
  S.data[sym].push({time:t, open:o, high:Math.max(o,g.p), low:Math.min(o,g.p), close:g.p, v:0});
}
function tickAsset(sym){
  const g=S.gen[sym], a=ASSETS[sym], c=S.data[sym][S.data[sym].length-1], ph=R.live?phase():PHASES[0];
  const sh=R.shock[a.cat]||0, z=0.82*gauss()+0.45*sh;
  const ev=R.live?evt():null, evOk=ev&&(!ev.only||ev.only.includes(sym)), evb=evOk&&ev.bias?(ev.bias[a.cat]||0):0, evv=ev&&ev.vf?(ev.vf[a.cat]||1):1;
  g.p *= Math.exp((g.mu + (g.nmu||0) + ph.bias*a.vol*0.1 + evb*a.vol*0.1)/TPC + a.vol*g.vf*ph.vf*evv/Math.sqrt(TPC)*z);
  if(!(g.p>0)) g.p=a.p*0.01;
  c.close=g.p; c.high=Math.max(c.high,g.p); c.low=Math.min(c.low,g.p);
  c.v += Math.round((200+Math.random()*800)*g.vf*(g.nleft>0?2.5:1));
}
function advance(){
  if(S.sub===0){ S.t+=60; for(const s of SYMS) newCandle(s,S.t); if(R.live) candleEvents(); }
  for(const k of ['aktie','krypto','rohstoff']) R.shock[k]=gauss();
  for(const s of SYMS) tickAsset(s);
  S.sub=(S.sub+1)%TPC;
  if(S.sub===0){ S.idx++; for(const s of SYMS){ if(S.data[s].length>KEEP+120) S.data[s].splice(0,S.data[s].length-KEEP); } }
}
function seedAsset(sym){ // Verlauf für einen neuen Wert nachträglich erzeugen
  S.gen[sym]=newGen(sym); S.data[sym]=[]; S.marks[sym]=S.marks[sym]||[]; S.draws[sym]=S.draws[sym]||[];
  const n=450, end=S.t;
  for(let i=n-1;i>=0;i--){ newCandle(sym,end-i*60); for(let k=0;k<TPC;k++){ R.shock={}; tickAsset(sym); } }
}

/* ---------- Nachrichten & Ereignisse ---------- */
function candleEvents(){
  for(const n of [...(S.pend||[])]) if(n.at<=S.t){ S.pend=S.pend.filter(x=>x!==n); fire(n); }
  const ev=evt();
  if(Math.random()<(ev&&ev.news||1)/24) makeNews(ev&&ev.cat);
  if(Math.random()<(ev&&ev.crash||1)/700) flashCrash();
}
function applyNews(syms, dir, k){
  for(const s of syms){ const g=S.gen[s], a=ASSETS[s], L=6+Math.floor(Math.random()*9);
    g.p*=Math.exp(dir*k*a.vol*0.3); g.nmu=dir*k*a.vol*0.7/L; g.nleft=L; g.ndir=dir; }
}
function makeNews(focusCat){
  let n;
  if(Math.random()<.2){
    const m=pick(MACRO), k=5+Math.random()*7, eff=[];
    for(const s of SYMS){ const a=ASSETS[s]; if(m.only&&!m.only.includes(s)) continue; let f=m.fx[a.cat]||0; if(s==='GLDX'&&m.gold) f=m.gold; if(f) eff.push([s,f]); }
    for(const [s,f] of eff) applyNews([s], Math.sign(f), k*Math.abs(f));
    n={txt:m.t, syms:eff.map(e=>e[0]), dir:0, macro:true, fx:Object.fromEntries(eff)};
  } else {
    let pool=SYMS.filter(s=>unlocked(s)); if(focusCat&&Math.random()<.7){ const f=pool.filter(s=>ASSETS[s].cat===focusCat); if(f.length) pool=f; } const sym=!focusCat&&Math.random()<.35?S.sym:pick(pool.length?pool:SYMS); const a=ASSETS[sym];
    const dir=Math.random()<.5?1:-1, key=dir>0?'pos':'neg';
    const list=[...NEWS[a.cat][key], ...((SPECIAL[sym]&&SPECIAL[sym][key])||[]), ...((SPECIAL[sym]&&SPECIAL[sym][key])||[])];
    let txt=pick(list).replaceAll('{n}',a.name); const rumor=Math.random()<.2, k=6+Math.random()*8;
    if(!rumor&&sh('insider')&&Math.random()<.65){
      (S.pend=S.pend||[]).push({at:S.t+120, sym, dir, k, txt});
      S.gen[sym].ins=S.t;
      publish({txt:`Insider-Tipp: Gleich kommt eine Meldung zu ${a.name}`+(sh('insider')>=2?(dir>0?' (gute Nachricht ▲)':' (schlechte Nachricht ▼)'):''), syms:[sym], dir:sh('insider')>=2?dir:0, insider:true});
      return;
    }
    if(rumor){ txt='Gerücht: '+txt; const truth=Math.random()<.6; applyNews([sym],dir,k*(truth?1:.6));
      if(!truth) (S.pend=S.pend||[]).push({at:S.t+60*(3+Math.floor(Math.random()*4)), sym, dir:-dir, k:k*1.1, txt:`Dementi: ${a.name} widerspricht dem Gerücht`}); }
    else applyNews([sym],dir,k);
    n={txt, syms:[sym], dir, rumor};
  }
  publish(n);
}
function fire(p){ applyNews([p.sym],p.dir,p.k); publish({txt:p.txt, syms:[p.sym], dir:p.dir}); }
function flashCrash(){
  const cat=pick(['aktie','krypto','rohstoff']), syms=SYMS.filter(s=>ASSETS[s].cat===cat);
  for(const s of syms){ const g=S.gen[s], a=ASSETS[s]; g.p*=Math.exp(-a.vol*(10+Math.random()*8)); g.nmu=a.vol*0.9; g.nleft=10; g.ndir=1; }
  R.crashUntil=S.t+60*12;
  publish({txt:`FLASH-CRASH bei ${CATS.find(c=>c[0]===cat)[1]}! Panikverkäufe, Kurse stürzen ab`, syms, dir:-1, crash:true});
  snd('crash'); buzz(60);
}
function publish(n){
  n.id=(S.nnid=(S.nnid||0)+1); n.t=S.t; n.day=S.day;
  S.news.unshift(n); S.news=S.news.slice(0,40);
  for(const s of n.syms){ S.marks[s].push({time:S.t, position:'aboveBar', shape:'square', c:'gold', text:n.crash?'CRASH':n.rumor?'?':n.insider?'i':'N'}); }
  drawMarks(); showNews(n); snd('news'); buzz(25); ticker(); if(n.crash) shake();
  if(S.npause&&S.phase==='run'){ setRun(false); toast('Spiel pausiert: Eilmeldung'); }
}
function showNews(n){
  const nb=$('newsbar'), one=n.syms.length===1?n.syms[0]:null;
  nb.className='newsbar show '+(n.dir>0?'pos':n.dir<0?'neg':'');
  nb.innerHTML=`<div class="nb-t"><b>${n.crash?'Flash-Crash':n.insider?'🕵️ Insider':n.rumor?'Gerücht':n.macro?'Weltwirtschaft':'Eilmeldung'} · ${hhmm(n.t)}</b>${esc(n.txt)}</div>`+(one&&one!==S.sym?`<button data-pick="${one}">${one} ›</button>`:'');
  R.newsShownAt=S.t;
}
function hideNewsIfOld(){ if(R.newsShownAt&&S.t-R.newsShownAt>60*8){ $('newsbar').className='newsbar'; R.newsShownAt=null; } }

/* ---------- Spielstart & Tage ---------- */
function pickPhase(){ const tot=PHASES.reduce((a,p)=>a+p.w,0); let r=Math.random()*tot; for(const p of PHASES){ if((r-=p.w)<0) return p.id; } return 'normal'; }
function newStats(){ return {opened:0,trades:0,wins:0,losses:0,sumWin:0,sumLoss:0,best:0,worst:0,streak:0,bestStreak:0,longWins:0,shortWins:0,newsWins:0,tp:0,sl:0,liq:0,lev10:0,lev20:0,perSym:{},catWins:{},days:0,green:0,bestGreen:0,allMis:0,dailyDone:0,crashWin:0,phoenix:0,broke:0,draws:0,maxEq:START,eqHist:[{d:0,eq:START}],fees:0,spins:0,jackpots:0,buys:0,maxed:0,shields:0,insiderWins:0,promos:0,champs:0,trailWins:0}; }
function newGame(){
  S = {v:2, ver:5, pro:false, t:Math.floor(Date.UTC(2026,0,5,9,0)/1000), sub:0, idx:0, day:1, gen:{}, data:{}, sym:'NOVA', tf:1, speed:0.5,
    ind:{sma:true,ema:false,bb:false,rsi:false,vol:false}, cash:START, pos:[], journal:[], marks:{}, draws:{},
    xp:0, best:null, dayStart:START, mis:[], dayStats:null, phase:'intro', nid:1, vib:true, snd:true, npause:false, acc:'indigo', ctype:'candle',
    st:newStats(), ach:{}, news:[], pend:[], daily:null, login:null, mphase:'normal', nextPhase:null, lastLvl:1, shop:{}, boost:{}, wheel:null, league:null, prestige:0, career:0, week:null, name:'', avatar:'🫵', sotd:null};
  for(const s of SYMS){ S.gen[s]=newGen(s); S.data[s]=[]; S.marks[s]=[]; S.draws[s]=[]; }
  R.live=false; for(let i=0;i<450*TPC;i++) advance();
  S.idx=0; startDayData();
}
function migrate(s){
  S=s; S.oldVer=S.ver; S.ver=5;
  const d={vib:true,snd:true,npause:false,acc:'indigo',ctype:'candle',ach:{},news:[],pend:[],daily:null,login:null,mphase:'normal',nextPhase:null,shop:{},boost:{},wheel:null,league:null,prestige:0,career:0,week:null,name:'',avatar:'🫵',sotd:null};
  for(const k in d) if(S[k]===undefined) S[k]=d[k];
  if(!S.st){ S.st=newStats(); S.st.maxEq=Math.max(START,equity()); S.st.days=Math.max(0,S.day-1); S.st.eqHist=[{d:0,eq:START},{d:S.day,eq:equity()}]; }
  const ns=newStats(); for(const k in ns) if(S.st[k]===undefined) S.st[k]=ns[k];
  if(S.lastLvl===undefined) S.lastLvl=levelOf(S.xp);
  for(const s of SYMS){ if(!S.gen[s]||!S.data[s]||!S.data[s].length) seedAsset(s); S.marks[s]=S.marks[s]||[]; S.draws[s]=S.draws[s]||[]; const g=S.gen[s]; if(g.nmu===undefined){ g.nmu=0; g.nleft=0; } }
  if(!ASSETS[S.sym]) S.sym='NOVA';
  if(!S.sotd){ const pool=SYMS.filter(x=>levelOf(S.xp)>=ASSETS[x].lvl); S.sotd=pick(pool); }
  if(S.oldVer!==5&&!S.career){ let n=0, cash=0, xp=0; for(const c of CAREER){ let v=[0,1]; try{ v=c[2](S); }catch(e){} if(v[0]<v[1]) break; n++; cash+=c[3]; xp+=50*n; }
    if(n){ S.career=n; R.catchUp={n,cash,xp}; } }
  S.dayStats=Object.assign({trades:0,wins:0,best:0,worst:0,syms:{},cats:{},news:0,achs:[]},S.dayStats||{});
  for(const m of S.mis||[]) if(!MISSIONS.find(x=>x.id===m.id)) m.k=m.n;
}
function startDayData(){
  S.mphase=S.nextPhase||(S.day===1?'normal':pickPhase()); S.nextPhase=null;
  const pool=MISSIONS.filter(m=>S.pro||!m.pro).sort(()=>Math.random()-.5);
  S.mis=pool.slice(0,3+sh('mis')).map(m=>({id:m.id,t:m.t,n:m.n,k:0}));
  S.dayStart=equity(); S.idx=0;
  { const pool=SYMS.filter(x=>unlocked(x)); S.sotd=pick(pool.length?pool:['NOVA']);
    S.event=S.day>1&&S.day%5===0?{day:S.day, id:pick(Object.keys(EVENTS))}:null;
    S.prog={day:S.day, opts:[...pool].sort(()=>Math.random()-.5).slice(0,3), pick:null}; }
  S.dayStats={trades:0,wins:0,best:0,worst:0,syms:{},cats:{},news:0,achs:[]};
  for(const s of SYMS) S.marks[s]=S.marks[s].filter(m=>m.time>=S.data[s][0].time);
}

/* ---------- Tagesbonus & Challenge (echtes Datum) ---------- */
function loginBonus(){
  const d=today(); if(S.login&&S.login.date===d) return 0;
  const streak=S.login&&S.login.date===today(-1)?S.login.streak+1:1;
  const bonus=Math.round(200*Math.min(streak,7)*(1+0.5*sh('bonus')));
  S.login={date:d, streak, best:Math.max(streak,(S.login&&S.login.best)||0)};
  gift(bonus); return bonus;
}
function daily(){
  const d=today();
  if(!S.daily||S.daily.date!==d){
    const prev=S.daily||{};
    const ch=DAILY[hash('kl'+d)%DAILY.length];
    S.daily={date:d, id:ch.id, k:0, done:false, streak:prev.streak||0, best:prev.best||0, lastDone:prev.lastDone||null, run:0, days:0};
  }
  return S.daily;
}
function dailyStreak(){ const D=daily(); return (D.lastDone===today()||D.lastDone===today(-1))?D.streak:0; }
function dailyEv(type, v){
  const D=daily(); if(D.done) return; const ch=DAILY.find(c=>c.id===D.id); let k=D.k;
  switch(D.id){
    case 'profit': if(type==='close') k+=Math.max(0,v.net); break;
    case 'wins': if(type==='close'&&v.net>0) k++; break;
    case 'news': if(type==='close'&&v.net>0&&v.p.news) k++; break;
    case 'streak': if(type==='close'){ D.run=v.net>0?(D.run||0)+1:0; k=Math.max(k,D.run); } break;
    case 'days': if(type==='day'&&v>0) k++; break;
    case 'short': if(type==='close'&&v.p.dir<0) k+=Math.max(0,v.net); break;
    case 'krypto': if(type==='close'&&ASSETS[v.p.sym].cat==='krypto') k+=Math.max(0,v.net); break;
    case 'rohstoff': if(type==='close'&&ASSETS[v.p.sym].cat==='rohstoff') k+=Math.max(0,v.net); break;
    case 'tp': if(type==='close'&&v.why==='Take-Profit') k++; break;
  }
  D.k=k;
  if(k>=ch.n){
    D.done=true; D.streak=D.lastDone===today(-1)?D.streak+1:1; D.lastDone=today(); D.best=Math.max(D.best||0,D.streak);
    const cash=Math.round(Math.min(3500,500*D.streak)*(1+0.5*sh('bonus'))); gift(cash); S.st.dailyDone++;
    queueOver({kind:'daily', cash, streak:D.streak, t:ch.t}); addXp(150); checkAch();
  }
}

/* ---------- Konto & Trades ---------- */
const price = sym => S.gen[sym].p;
const gift = v => { S.cash+=v; S.dayStart+=v; };
const feeRate = () => S.boost&&S.boost.nofee===S.day ? 0 : FEE*(1-0.25*((S.shop&&S.shop.fee)||0));
const sh = id => (S.shop&&S.shop[id])||0;
const comboMul = () => 1+0.1*Math.min(10,Math.max(0,S.st.streak));
const xpMul = () => (S.boost&&S.boost.xp2===S.day?2:1)*(1+0.25*(S.prestige||0))*((evt()&&evt().xp)||1);  // Geschenke zählen nicht als Handelsgewinn
const pnl = (p, px=price(p.sym)) => p.dir*(px/p.entry-1)*p.stake*p.lev;
const equity = () => S.cash + S.pos.reduce((a,p)=>a+p.stake+Math.max(-p.stake,pnl(p)),0) + (S.orders||[]).reduce((a,o)=>a+o.res,0);

function open(dir){
  if(S.phase!=='run' && S.phase!=='pause'){ toast('Starte zuerst den Handelstag.'); return; }
  const sym=S.sym; if(!unlocked(sym)){ toast(`${ASSETS[sym].name} wird mit Level ${ASSETS[sym].lvl} freigeschaltet.`); buzz(30); return; }
  const stake=Math.floor(+$('stake').value), lev=+$('lev').value;
  if(lev>maxLev()){ toast('Dieser Hebel ist noch gesperrt.'); return; }
  if(!(stake>=50)){ toast('Mindesteinsatz 50 €.'); return; }
  const slp=+$('sl').value/100, tpp=+$('tp').value/100;
  const o={sym, dir, stake, lev, slp:$('useSl').checked&&slp>0?slp:0, tpp:$('useTp').checked&&tpp>0?tpp:0, trail:sh('trail')&&$('useTrail').checked&&slp>0?slp:0};
  if(S.pro&&$('useLim').checked){
    const lim=+String($('lim').value).replace(',','.'), px=price(sym);
    if(!(lim>0)){ toast('Bitte einen Limit-Kurs eingeben.'); return; }
    const fee=stake*lev*feeRate(); if(stake+fee>S.cash){ toast('Nicht genug freies Geld.'); buzz(30); return; }
    S.cash-=stake+fee; S.orders=S.orders||[]; S.orders.push({...o, id:S.nid++, lim, below:lim<px, res:stake+fee});
    toast(`⏱ Limit-Order: ${dir>0?'Long':'Short'} ${sym}, sobald der Kurs ${lim<px?'auf':'über'} ${fmtP(lim,sym)} ${lim<px?'fällt':'steigt'}`); snd('coin'); buzz(12);
    log(`Limit-Order ${dir>0?'Long':'Short'} ${sym} bei ${fmtP(lim,sym)}`, null); ui(); renderPortfolio(); return;
  }
  const fee=stake*lev*feeRate();
  if(stake+fee>S.cash){ toast('Nicht genug freies Geld.'); buzz(30); return; }
  S.cash-=stake+fee; openPos(o, fee);
}
function openPos(o, fee){
  const {sym, dir, stake, lev}=o, px=price(sym), g=S.gen[sym];
  const p={id:S.nid++, sym, dir, entry:px, stake, lev, t:S.t,
    sl: o.slp ? px*(1-dir*o.slp) : null, tp: o.tpp ? px*(1+dir*o.tpp) : null, rsi:lastRsi(sym), news:g.nleft>0, insider:!!g.ins&&S.t-g.ins<=60*12, trail:o.trail||0, crash:!!(R.crashUntil&&S.t<R.crashUntil)};
  S.st.fees+=fee; S.pos.push(p); S.st.opened++;
  S.dayStats.syms[sym]=1; S.dayStats.cats[ASSETS[sym].cat]=1;
  if(p.sl) bump('sl3'); bump('two', Object.keys(S.dayStats.syms).length, true); bump('cats', Object.keys(S.dayStats.cats).length, true);
  S.marks[sym].push({time:S.t, position:dir>0?'belowBar':'aboveBar', shape:dir>0?'arrowUp':'arrowDown', c:dir>0?'up':'down', text:(dir>0?'L ':'S ')+fmtP(px,sym)});
  log(`${dir>0?'Long':'Short'} ${sym} ${lev}× ${fmtE(stake,0)} zu ${fmtP(px,sym)}`, null);
  snd(dir>0?'buy':'sell'); buzz(18);
  drawMarks(); drawPosLines(); checkAch(); ui();
}
function checkOrders(){
  for(const o of [...(S.orders||[])]){ const px=price(o.sym);
    if(o.below?px<=o.lim:px>=o.lim){ S.orders=S.orders.filter(x=>x!==o); openPos(o, o.res-o.stake); S.st.limits=(S.st.limits||0)+1; toast(`⏱ Limit ausgelöst: ${o.dir>0?'Long':'Short'} ${o.sym} zu ${fmtP(px,o.sym)}`,'good'); }
  }
}
function cancelOrder(id, quiet){ const o=(S.orders||[]).find(x=>x.id===id); if(!o) return; S.orders=S.orders.filter(x=>x!==o); S.cash+=o.res; if(!quiet){ toast('Limit-Order gelöscht, Geld zurück.'); ui(); renderPortfolio(); } }
function close(p, px, why){
  const pl=Math.max(-p.stake, pnl(p,px)), fee=p.stake*p.lev*feeRate()*(px/p.entry); let net=pl-fee;
  S.cash+=p.stake+pl-fee;
  if(net<0&&S.boost&&S.boost.shield>0&&why!=='Börsenschluss'){ const r=Math.min(-net,1500); S.cash+=r; net+=r; S.boost.shield--; S.st.shields++; toast(`🧱 Schutzschild! ${fmtE(r,0)} erstattet`,'gold'); snd('coin'); } S.st.fees+=fee; S.pos=S.pos.filter(q=>q!==p);
  const st=S.dayStats; st.trades++; if(net>0) st.wins++; st.best=Math.max(st.best,net); st.worst=Math.min(st.worst,net);
  const L=S.st, cat=ASSETS[p.sym].cat;
  L.trades++; L.perSym[p.sym]=(L.perSym[p.sym]||0)+net; L.best=Math.max(L.best,net); L.worst=Math.min(L.worst,net);
  if(net>0){ L.wins++; L.sumWin+=net; L.streak=Math.max(0,L.streak)+1; L.bestStreak=Math.max(L.bestStreak,L.streak); if(p.dir>0) L.longWins++; else L.shortWins++;
    if(p.news) L.newsWins++; if(p.insider) L.insiderWins++; if(p.trail&&why==='Stop-Loss') L.trailWins++; if(p.lev>=10) L.lev10++; if(p.lev>=20) L.lev20++; L.catWins[cat]=1; if(p.crash||(R.crashUntil&&S.t<R.crashUntil&&ASSETS[p.sym])) L.crashWin++; }
  else { L.losses++; L.sumLoss+=-net; L.streak=0; }
  if(why==='Take-Profit') L.tp++; if(why==='Stop-Loss') L.sl++; if(why==='Liquidiert') L.liq++;
  let xp=0;
  if(net>0){ xp=Math.round((5+Math.min(60,Math.round(net/25)))*comboMul()*(p.sym===S.sotd?1.5:1)); bump('win3'); if(p.dir<0) bump('shortwin'); if(p.lev===1) bump('nolev'); if(p.dir>0&&p.rsi!=null&&p.rsi<35) bump('rsilong'); if(p.news) bump('news'); if(net>=200) bump('big'); }
  else if(why==='Stop-Loss') xp=2;
  if(why==='Take-Profit') bump('tp');
  bump('five');
  S.marks[p.sym].push({time:S.t, position:p.dir>0?'aboveBar':'belowBar', shape:'circle', c:net>=0?'up':'down', text:sgn(net,0)});
  log(`${why}: ${p.sym} ${p.dir>0?'Long':'Short'}${p.part?' (½)':''}`, net);
  if(why!=='Manuell'){ toast(`${why} ${p.sym}: ${sgn(net)} €`, net>=0?'good':'bad'); }
  snd(net>=0?'win':'loss'); buzz(net>=0?25:40);
  flash(net>=0); floatPl(net, p.sym); if(net>0) coinBurst(Math.min(24,4+Math.round(net/60))); if(net<-300||why==='Liquidiert') shake();
  if(net>0){ S.st.symWins=S.st.symWins||{}; S.st.symWins[p.sym]=(S.st.symWins[p.sym]||0)+1; checkCard(p.sym); }
  if(net>0) hof('trades',{v:net,d:S.day,t:`${p.sym} ${p.dir>0?'Long':'Short'} ${p.lev}×`}); addXp(xp); dailyEv('close',{p,net,why}); weekEv('close',{p,net,why}); trackEq(); checkAch();
  drawMarks(); drawPosLines();
}
function closeHalf(p){
  if(p.stake<100){ toast('Zu klein zum Teilen.'); return; }
  const q={...p, stake:p.stake/2, part:true}; p.stake/=2; close(q, price(p.sym), 'Manuell'); ui();
}
function breakEven(p){ p.sl=p.entry; drawPosLines(); toast('Stop-Loss auf Einstieg gesetzt. Dieser Trade kann nicht mehr verlieren (außer Gebühren).'); buzz(12); ui(); }
function checkStops(){
  for(const p of [...S.pos]){
    const px=price(p.sym);
    if(p.trail&&p.sl!=null){ const ns=px*(1-p.dir*p.trail); if(p.dir>0?ns>p.sl:ns<p.sl){ p.sl=ns; if(p.sym===S.sym) R.trailDirty=true; } }
    if(p.sl!=null && (p.dir>0?px<=p.sl:px>=p.sl)) close(p,p.sl,'Stop-Loss');
    else if(p.tp!=null && (p.dir>0?px>=p.tp:px<=p.tp)) close(p,p.tp,'Take-Profit');
    else if(pnl(p,px)<=-p.stake*.95) close(p,px,'Liquidiert');
  }
}
function trackEq(){ const e=equity(); if(e>S.st.maxEq) S.st.maxEq=e; if(S.st.broke&&e>=20000){ S.st.phoenix++; S.st.broke=0; } }
function bump(id, v, abs){
  const m=S.mis.find(x=>x.id===id); if(!m||m.k>=m.n) return;
  m.k = abs? Math.min(m.n,v) : m.k+1;
  if(m.k>=m.n){ addXp(50); toast(`Mission erfüllt: ${m.t} (+50 XP)`,'good'); snd('coin');
    if(S.mis.every(x=>x.k>=x.n)){ S.st.allMis++; toast('Alle Missionen geschafft! 🎉','gold'); confetti(80); } }
}
function addXp(n, raw){
  if(!n) return; if(!raw) n=Math.round(n*xpMul()); const l0=levelOf(S.xp); S.xp+=n; const l1=levelOf(S.xp);
  if(l1>l0){ for(let l=l0+1;l<=l1;l++){ const b=l===4?2500:l===8?10000:0; if(b) gift(b); } queueOver({kind:'level', from:l0, to:l1}); checkAch(); }
}
function checkAch(){
  if(R.busyAch) return; R.busyAch=true;
  const l=levelOf(S.xp);
  for(const a of ACH){ if(S.ach[a.id]) continue; let ok=false; try{ ok=a.f(S,l); }catch(e){}
    if(ok){ S.ach[a.id]=S.day; S.dayStats&&S.dayStats.achs.push(a.id); toast(`${a.i} Abzeichen: ${a.t}${a.x?` (+${a.x} XP)`:''}`,'gold'); snd('ach'); buzz(30); if(a.x){ R.busyAch=false; addXp(a.x,true); R.busyAch=true; } }
  }
  R.busyAch=false;
  checkCareer();
}
function log(txt,v){ S.journal.unshift({d:S.day,txt,v}); S.journal=S.journal.slice(0,80); }

/* ---------- Indikatoren ---------- */
function agg(sym, tf){
  const out=[], d=S.data[sym], step=tf*60;
  for(const c of d){
    const t=Math.floor(c.time/step)*step, l=out[out.length-1];
    if(l && l.time===t){ l.high=Math.max(l.high,c.high); l.low=Math.min(l.low,c.low); l.close=c.close; l.v+=c.v; }
    else out.push({time:t,open:c.open,high:c.high,low:c.low,close:c.close,v:c.v});
  }
  return out;
}
const aggT = (t,tf=S.tf) => Math.floor(t/(tf*60))*(tf*60);
function sma(b,n){ let s=0; return b.map((c,i)=>{ s+=c.close; if(i>=n) s-=b[i-n].close; return i>=n-1?{time:c.time,value:s/n}:{time:c.time}; }); }
function ema(b,n){ const k=2/(n+1); let e; return b.map((c,i)=>{ e = i===0?c.close:c.close*k+e*(1-k); return i>=n-1?{time:c.time,value:e}:{time:c.time}; }); }
function boll(b,n,m){ const u=[],l=[]; for(let i=0;i<b.length;i++){ if(i<n-1){u.push({time:b[i].time});l.push({time:b[i].time});continue;} let s=0,q=0; for(let j=i-n+1;j<=i;j++){s+=b[j].close;q+=b[j].close**2;} const mean=s/n, sd=Math.sqrt(Math.max(0,q/n-mean**2)); u.push({time:b[i].time,value:mean+m*sd}); l.push({time:b[i].time,value:mean-m*sd}); } return [u,l]; }
function rsi(b,n=14){ let g=0,l=0; return b.map((c,i)=>{ if(i===0) return {time:c.time}; const ch=c.close-b[i-1].close, up=Math.max(ch,0), dn=Math.max(-ch,0); if(i<=n){ g+=up/n; l+=dn/n; return i===n?{time:c.time,value:l===0?100:100-100/(1+g/l)}:{time:c.time}; } g=(g*(n-1)+up)/n; l=(l*(n-1)+dn)/n; return {time:c.time,value:l===0?100:100-100/(1+g/l)}; }); }
function lastRsi(sym){ const r=rsi(agg(sym,S.tf)); const v=r[r.length-1]; return v&&v.value; }
const dayOpen = s => { const d=S.data[s]; return d[Math.max(0,d.length-1-S.idx)].open; };
const dayChg = s => (price(s)/dayOpen(s)-1)*100;

/* ---------- Ablauf ---------- */
function step(){
  advance(); checkOrders(); checkStops(); hideNewsIfOld(); if(R.trailDirty&&S.sub===0){ R.trailDirty=false; drawPosLines(); }
  if(S.sub===0 && S.idx>=DAYLEN){ endDay(); }
  render(false);
  if(S.sub===0){ trackEq(); if(curTab==='mkt') renderMarkets(); if(curTab==='pos') renderPortfolio(); }
}
function setRun(on){
  clearInterval(R.timer); R.timer=null;
  if(on){ S.phase='run'; R.live=true; R.timer=setInterval(step, 800/S.speed); hideOver(); tab('trade'); if(R.queue.length&&!R.overClosable) setTimeout(()=>{ if(!$('over').classList.contains('show')) nextOver(); },400); }
  else if(S.phase==='run') S.phase='pause';
  ui();
}
function endDay(){
  setRun(false);
  for(const o of [...(S.orders||[])]) cancelOrder(o.id,true);
  for(const p of [...S.pos]) close(p,price(p.sym),'Börsenschluss');
  const eq0=equity(), ret=(eq0/S.dayStart-1)*100, L=S.st;
  const zins=Math.round(S.cash*0.005*sh('zins')); if(zins>0) S.cash+=zins;
  let progRes=''; { const P=S.prog; if(P&&P.day===S.day&&P.pick){ const win=[...P.opts].sort((a,b)=>dayChg(b)-dayChg(a))[0];
    if(win===P.pick){ S.cash+=1500; addXp(100); S.st.progWins=(S.st.progWins||0)+1; progRes=`<p>🔮 Prognose richtig! <b>${win}</b> lag vorn: <b class="num up">+1.500 €</b>, +100 XP</p>`; }
    else progRes=`<p>🔮 Prognose daneben: <b>${win}</b> lag vorn (${sgn(dayChg(win))} %), nicht ${P.pick}.</p>`; } }
  const eq=equity(); const lgRes=leagueDay(ret);
  if(ret>2) bump('ret2');
  if(S.best==null||ret>S.best) S.best=ret;
  L.days++; if(ret>0){ L.green++; L.bestGreen=Math.max(L.bestGreen,L.green); } else L.green=0;
  L.eqHist.push({d:S.day,eq}); if(L.eqHist.length>200) L.eqHist.splice(1,L.eqHist.length-200);
  hof('days',{v:ret,d:S.day,t:`Tag ${S.day} · ${phase().n}`}); dailyEv('day', ret); weekEv('day', ret); trackEq(); checkAch();
  S.phase='end'; snd('bell'); buzz(40);
  if(ret>=5) confetti(120);
  S.nextPhase=pickPhase(); const np=PHASES.find(p=>p.id===S.nextPhase);
  const st=S.dayStats, broke=eq<100;
  if(broke){ L.broke=1; }
  const achs=(st.achs||[]).map(id=>ACH.find(a=>a.id===id)).filter(Boolean);
  showOver(`<div class="kicker">Börsenschluss · ${phase().n}</div><h2>Tag ${S.day} vorbei</h2>
    <div class="big num ${ret>=0?'up':'down'}">${sgn(ret)} %</div>
    <div class="stats">
      <div><span>Kontostand</span><b class="num">${fmtE(eq,0)}</b></div>
      <div><span>Trades</span><b class="num">${st.trades}</b></div>
      <div><span>Trefferquote</span><b class="num">${st.trades?Math.round(st.wins/st.trades*100):0} %</b></div>
      <div><span>Bester Trade</span><b class="num">${sgn(st.best,0)} €</b></div>
      <div><span>Missionen</span><b class="num">${S.mis.filter(m=>m.k>=m.n).length}/${S.mis.length}</b></div>
      <div><span>Level</span><b class="num">${levelOf(S.xp)}</b></div>
    </div>
    ${zins>0?`<p>🏦 Zinsen auf dein freies Geld: <b class="num up">+${fmtE(zins,0)}</b></p>`:''}
    ${progRes}
    ${lgRes}
    ${achs.length?`<p>Neue Abzeichen: <b>${achs.map(a=>a.i+' '+a.t).join(', ')}</b></p>`:''}
    <p>${broke?'Dein Konto ist leer. Du startest neu mit 10.000 €. Schaffst du es zurück auf 20.000 €? Dann gibt es das Phönix-Abzeichen.':st.trades===0?'Ohne Trades kein Gewinn. Morgen ist ein neuer Tag.':ret>=5?'Überragend gehandelt! 🚀':ret>=0?'Gut gehandelt. Das Konto geht in den nächsten Tag mit.':'Verluste gehören dazu. Achte morgen auf deine Stop-Loss-Marken.'}</p>
    <div class="phasebox"><span class="mute">Ausblick für Tag ${S.day+1}</span><b class="${phCls(np.id)}">${np.n}</b>${np.d}</div>
    <button class="primary" id="next">Tag ${S.day+1} starten</button>`);
  $('next').onclick=()=>{ if(broke){ S.cash=START; S.pos=[]; } S.day++; startDayData(); loginCheck(); S.phase='intro'; render(true); intro(); if(R.seasonEnd){ const o=R.seasonEnd; R.seasonEnd=null; R.queue.push(o); } };
  save(); render(false);
}
const phCls = id => id==='bull'?'phase-bull':id==='bear'?'phase-bear':id==='vol'?'phase-vol':'';
function tipOfDay(){ const t=TIPS[(S.day+hash(today()))%TIPS.length]; return `<div class="tipbox">💡 <b>${t[0]}:</b> ${t[1]}</div>`; }
function progBox(){
  const P=S.prog; if(!P||P.day!==S.day||P.opts.length<2) return '';
  return `<div class="phasebox prog"><span class="mute">🔮 Tagesprognose: Welcher Wert steigt heute am stärksten?</span><div class="progbtns">${P.opts.map(s=>`<button data-prog="${s}" class="${P.pick===s?'on':''}">${s}</button>`).join('')}</div><small class="mute">Richtig getippt: +1.500 € und +100 XP</small></div>`;
}
function intro(extra=''){
  const ph=phase();
  showOver(`<div class="kicker">Handelstag ${S.day}</div><h2>${S.day===1&&!S.st.trades?'Willkommen bei Kurslauf':'Bereit für die Börse?'}</h2>
    ${extra}
    <p>Du hast <b class="num">${fmtE(equity(),0)}</b> Spielgeld. Jede Kerze ist eine Minute, der Tag hat ${DAYLEN} Kerzen.</p>
    ${S.day===1&&!S.st.trades?`<p>Steigt der Kurs? Tipp auf <b class="up">Long</b>. Fällt er? Tipp auf <b class="down">Short</b>. Stop-Loss und Take-Profit setzt das Spiel automatisch. Achte auf <b>Eilmeldungen</b>: Sie bewegen die Kurse.</p>`:''}
    <div class="phasebox"><span class="mute">Marktphase heute</span><b class="${phCls(ph.id)}">${ph.n}</b>${ph.d}</div>
    ${evt()?`<div class="phasebox evbox"><span class="mute">Event-Tag!</span><b>${evt().i} ${evt().n}</b>${evt().d}${evt().xp>1?` <b class="gold" style="display:inline">XP ×${String(evt().xp).replace('.',',')}</b>`:''}</div>`:''}
    ${progBox()}
    ${S.sotd?`<div class="phasebox"><span class="mute">⭐ Aktie des Tages</span><b class="sotd">${ASSETS[S.sotd].name} (${S.sotd})</b>Gewinne damit bringen heute 50 % mehr XP.</div>`:''}
    ${tipOfDay()}
    <button class="primary" id="go">Handel starten</button>`);
  $('go').onclick=()=>setRun(true);
}
function loginCheck(){ const b=loginBonus(); if(b){ toast(`Täglicher Bonus: +${fmtE(b,0)} (Serie ${S.login.streak})`,'good'); snd('coin'); } daily(); return b; }

/* ---------- Overlays (Level-up, Challenge) ---------- */
function queueOver(o){ R.queue.push(o); if(!R.booting&&!$('over').classList.contains('show')) nextOver(); }
function nextOver(){
  const o=R.queue.shift(); if(!o) return false;
  const wasRun=S.phase==='run'; if(wasRun) setRun(false);
  R.overClosable=true;
  if(o.kind==='level'){
    const un=[]; for(let l=o.from+1;l<=o.to;l++){
      SYMS.filter(s=>ASSETS[s].lvl===l).forEach(s=>un.push(`📈 ${ASSETS[s].name}`));
      LEVS.filter(x=>x[1]===l&&l>1).forEach(x=>un.push(`⚡ Hebel ${x[0]}×`));
      THEMES.filter(x=>x[2]===l&&l>1).forEach(x=>un.push(`🎨 Thema ${x[1]}`));
      if(BONUS[l]) un.push('🎁 '+BONUS[l]);
    }
    showOver(`<div class="hero">🎉</div><div class="center"><div class="kicker">Level-up</div><h2>Level ${o.to}: ${titleOf(o.to)}</h2>
      ${un.length?`<p>Neu freigeschaltet:</p><div class="unl">${un.map(u=>`<span>${u}</span>`).join('')}</div>`:'<p>Weiter so, der nächste Rang wartet.</p>'}</div>
      <button class="primary" id="ok">${wasRun?'Weiter handeln':'Super'}</button>`);
    snd('level'); buzz(50); confetti(160);
  } else if(o.kind==='daily'){
    showOver(`<div class="hero">⭐</div><div class="center"><div class="kicker">Tages-Challenge geschafft</div><h2>${esc(o.t)}</h2>
      <p>Belohnung: <b class="num">+${fmtE(o.cash,0)}</b> und <b>+150 XP</b><br>Challenge-Serie: <b>${o.streak} ${o.streak===1?'Tag':'Tage'}</b> 🔥</p>
      <p>Morgen gibt es eine neue Challenge. Je länger die Serie, desto höher der Bonus.</p></div>
      <button class="primary" id="ok">${wasRun?'Weiter handeln':'Super'}</button>`);
    snd('level'); confetti(100);
  }
  else if(o.kind==='season'){
    const L=LEAGUES[o.tier], N=LEAGUES[o.newTier];
    showOver(`<div class="hero">${o.rank===1?'🏆':o.newTier>o.tier?'⬆️':o.newTier<o.tier?'⬇️':'🏁'}</div><div class="center"><div class="kicker">Saison ${o.season} beendet · Liga ${L[0]}</div><h2>Platz ${o.rank} von 10</h2>
      <p>${o.newTier>o.tier?`Aufstieg in die <b>${N[1]} ${N[0]}-Liga</b>!`:o.newTier<o.tier?`Abstieg in die ${N[1]} ${N[0]}-Liga. Nächste Saison holst du dir das zurück.`:`Du bleibst in der ${N[1]} ${N[0]}-Liga.`}</p>
      ${o.cash?`<p>Preisgeld: <b class="num">+${fmtE(o.cash,0)}</b> und <b>+${o.xp} XP</b></p>`:''}</div>
      <button class="primary" id="ok">${wasRun?'Weiter handeln':'Neue Saison'}</button>`);
    snd(o.rank<=3?'level':'bell'); if(o.rank<=3) confetti(160);
  }
  else if(o.kind==='career'){
    showOver(`<div class="hero">🎬</div><div class="center"><div class="kicker">Karriere · Kapitel ${o.n} geschafft</div><h2>${esc(o.t)}</h2>
      <p>Belohnung: <b class="num">+${fmtE(o.cash,0)}</b> und <b>+${o.xp} XP</b></p>${o.n<CAREER.length?`<p>Nächstes Kapitel: <b>${CAREER[o.n][0]}</b><br>${CAREER[o.n][1]}</p>`:'<p>Du hast die ganze Karriere durchgespielt!</p>'}</div>
      <button class="primary" id="ok">${wasRun?'Weiter handeln':'Weiter'}</button>`);
    snd('level'); confetti(140);
  }
  else if(o.kind==='ipo'){
    showOver(`<div class="hero">🔔</div><div class="center"><div class="kicker">Börsengang Nr. ${o.n}</div><h2>Deine Firma ist an der Börse!</h2>
      <p>Du hast <b class="num">${fmtE(o.eq,0)}</b> erwirtschaftet. Ab jetzt bekommst du dauerhaft <b>+${25*o.n} % XP</b>, und neben deinem Namen leuchtet ein ⭐ mehr.</p>
      <p>Du startest mit <b class="num">${fmtE(o.start,0)}</b> neu. Level, Abzeichen, Shop-Upgrades und Liga bleiben.</p></div>
      <button class="primary" id="ok">Los geht's</button>`);
    snd('level'); confetti(220);
  }
  $('ok').onclick=()=>{ R.overClosable=false; hideOver(); if(!nextOver()&&wasRun) setRun(true); };
  return true;
}
function showOver(h){ $('card').innerHTML=h; $('over').classList.add('show'); $('card').scrollTop=0; }
function hideOver(){ $('over').classList.remove('show'); }
function toast(m, cls=''){ const e=document.createElement('div'); e.className='toast '+cls; e.textContent=m; $('toasts').append(e); while($('toasts').children.length>3) $('toasts').firstChild.remove(); setTimeout(()=>e.remove(),2800); }
function flash(up){ const e=$('hdrEq'); e.classList.remove('flash-up','flash-down'); void e.offsetWidth; e.classList.add(up?'flash-up':'flash-down'); }

/* ---------- Charts ---------- */
let chart, rsiC, cs, ln, ar, vs, ls={}, rs;
const probe=document.createElement('i'); probe.style.display='none'; document.body.append(probe);
const col = v => { probe.style.color=`var(--${v})`; return getComputedStyle(probe).color; };
const alpha = (c,a) => c.replace('rgb(','rgba(').replace(')',`,${a})`);
const ms = () => S.ctype==='line'?ln:S.ctype==='area'?ar:cs;
function theme(){
  const o={layout:{background:{type:'solid',color:col('card')},textColor:col('mute'),fontFamily:'JetBrains Mono, monospace',fontSize:11},
    grid:{vertLines:{color:alpha(col('line'),.6)},horzLines:{color:alpha(col('line'),.6)}},
    rightPriceScale:{borderColor:col('line'),minimumWidth:84}, timeScale:{borderColor:col('line')},
    crosshair:{vertLine:{color:col('mute'),labelBackgroundColor:col('acc')},horzLine:{color:col('mute'),labelBackgroundColor:col('acc')}}};
  chart.applyOptions(o); rsiC.applyOptions(o);
  cs.applyOptions({upColor:col('up'),downColor:col('down'),wickUpColor:col('up'),wickDownColor:col('down')});
  ln.applyOptions({color:col('acc')});
  ar.applyOptions({lineColor:col('acc'),topColor:alpha(col('acc'),.35),bottomColor:alpha(col('acc'),0)});
  ls.sma.applyOptions({color:col('sma')}); ls.ema.applyOptions({color:col('ema')});
  ls.bbu.applyOptions({color:col('bb')}); ls.bbl.applyOptions({color:col('bb')});
  rs.applyOptions({color:col('acc')});
  watermark();
  drawMarks(); drawPosLines(); drawDraws(); render(true);
}
function watermark(){ chart.applyOptions({watermark:{visible:true,text:S.sym,fontSize:64,fontFamily:'Space Grotesk, sans-serif',fontStyle:'700',color:alpha(col('mute'),.08),horzAlign:'center',vertAlign:'center'}}); }
function makeCharts(){
  const base={autoSize:true, crosshair:{mode:LW.CrosshairMode.Normal}, timeScale:{timeVisible:true,secondsVisible:false,rightOffset:6,barSpacing:12}, handleScale:{axisPressedMouseMove:true,pinch:true,mouseWheel:true}, kineticScroll:{touch:true}};
  chart=LW.createChart($('main'),base);
  rsiC=LW.createChart($('rsi'),{...base, handleScroll:false, handleScale:false, timeScale:{...base.timeScale, visible:false}});
  cs=chart.addCandlestickSeries({borderVisible:false});
  ln=chart.addLineSeries({lineWidth:2,priceLineVisible:true,lastValueVisible:true});
  ar=chart.addAreaSeries({lineWidth:2,priceLineVisible:true,lastValueVisible:true});
  vs=chart.addHistogramSeries({priceScaleId:'vol',priceFormat:{type:'volume'},lastValueVisible:false,priceLineVisible:false});
  chart.priceScale('vol').applyOptions({scaleMargins:{top:.84,bottom:0}});
  const lo={lineWidth:2,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false};
  ls.sma=chart.addLineSeries(lo); ls.ema=chart.addLineSeries(lo);
  ls.bbu=chart.addLineSeries({...lo,lineWidth:1,lineStyle:LW.LineStyle.Dashed}); ls.bbl=chart.addLineSeries({...lo,lineWidth:1,lineStyle:LW.LineStyle.Dashed});
  rs=rsiC.addLineSeries({autoscaleInfoProvider:()=>({priceRange:{minValue:0,maxValue:100}}),lineWidth:2,priceLineVisible:false,lastValueVisible:true,priceFormat:{type:'price',precision:0,minMove:1}});
  rs.createPriceLine({price:70,color:'#dc2d4b',lineStyle:LW.LineStyle.Dotted,lineWidth:1,axisLabelVisible:false});
  rs.createPriceLine({price:30,color:'#0b9a70',lineStyle:LW.LineStyle.Dotted,lineWidth:1,axisLabelVisible:false});
  rsiC.priceScale('right').applyOptions({scaleMargins:{top:.08,bottom:.08}});
  chart.timeScale().subscribeVisibleLogicalRangeChange(r=>{ if(r) rsiC.timeScale().setVisibleLogicalRange(r); });
  chart.subscribeCrosshairMove(prm=>legend(prm.time!==undefined?prm.seriesData.get(ms()):null));
  chart.subscribeClick(onClick);
  new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-acc']});
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme);
  const lo2=document.createElement('div'); lo2.className='lockover'; lo2.id='lockover'; $('main').append(lo2);
}
function setCtype(t){
  const old=ms(); R.posLines.forEach(l=>l.s.removePriceLine(l.o)); R.posLines=[]; R.draws.forEach(d=>d.k==='h'?d.s.removePriceLine(d.o):chart.removeSeries(d.o)); R.draws=[];
  old.setMarkers([]); old.setData([]); S.ctype=t; render(true); drawMarks(); drawPosLines(); drawDraws();
}
function legend(c){
  const b=R.bars; if(!c) c=b&&b[b.length-1]; if(!c) return;
  const sym=S.sym, a=ASSETS[sym], close=c.close!==undefined?c.close:c.value, ch=dayChg(sym);
  const sig=analyst(sym);
  if(!S.pro||c.open===undefined){ put('legend',`<b>${a.name}</b><span class="num ${ch>=0?'up':'down'}">${fmtP(close,sym)} (${sgn(ch)} %)</span>`+(S.ind.sma&&!S.pro?`<span style="color:${col('sma')}">— Ø 20 Kerzen</span>`:'')+sig); return; }
  const cc=(c.close/c.open-1)*100;
  put('legend',`<b>${sym} · ${TFS.find(x=>x[0]===S.tf)[1]}</b><span class="num">O ${fmtP(c.open,sym)}</span><span class="num">H ${fmtP(c.high,sym)}</span><span class="num">L ${fmtP(c.low,sym)}</span><span class="num ${cc>=0?'up':'down'}">C ${fmtP(c.close,sym)}</span>`+
    (S.ind.sma?`<span style="color:${col('sma')}">SMA 20</span>`:'')+(S.ind.ema?`<span style="color:${col('ema')}">EMA 50</span>`:'')+(S.ind.bb?`<span>BB 20,2</span>`:'')+sig);
}
function analyst(sym){
  if(!sh('analyst')) return '';
  R.sig=R.sig||{}; const key=sym+':'+S.t; if(!R.sig[sym]||R.sig[sym].k!==key){
    const g=S.gen[sym], a=ASSETS[sym], drift=(g.mu+(g.nmu||0)+phase().bias*a.vol*0.1)/a.vol;
    let d=Math.abs(drift)<0.05?0:Math.sign(drift); if(Math.random()>(sh('analyst')>=2?.85:.7)) d=d===0?pick([1,-1]):(Math.random()<.5?0:-d);
    R.sig[sym]={k:key,d}; }
  const d=R.sig[sym].d; return `<span class="${d>0?'up':d<0?'down':''}">🔭 ${d>0?'Analyst: eher steigend':d<0?'Analyst: eher fallend':'Analyst: seitwärts'}</span>`;
}
function render(full){
  const sym=S.sym, bars=agg(sym,S.tf); R.bars=bars;
  const last=bars[bars.length-1], up=col('up'), dn=col('down'), m=ms();
  const vol=bars.map(c=>({time:c.time,value:c.v,color:alpha(c.close>=c.open?up:dn,.35)}));
  const conv = c => S.ctype==='candle'?c:{time:c.time,value:c.close};
  if(full){
    const a=ASSETS[sym], pf={type:'price',precision:a.dec,minMove:1/10**a.dec};
    for(const s of [cs,ln,ar]) s.applyOptions({priceFormat:pf});
    for(const s of [cs,ln,ar]) if(s!==m) s.setData([]);
    chart.applyOptions({localization:{locale:'de-DE',priceFormatter:v=>fmtP(v,sym)}}); m.setData(bars.map(conv)); vs.setData(S.ind.vol?vol:[]);
    const n=bars.length; chart.timeScale().setVisibleLogicalRange({from:Math.max(0,n-55),to:n+6});
    watermark();
    const lk=$('lockover'); if(lk){ lk.classList.toggle('show',!unlocked(sym)); lk.innerHTML=unlocked(sym)?'':`<div><b>🔒</b>${a.name} wird mit <b>Level ${a.lvl}</b> freigeschaltet.<br><span class="mute">Du kannst zuschauen, aber noch nicht handeln.</span></div>`; }
  } else { m.update(conv(last)); if(S.ind.vol) vs.update(vol[vol.length-1]); }
  ls.sma.setData(S.ind.sma?sma(bars,20):[]); ls.ema.setData(S.ind.ema?ema(bars,50):[]);
  const [u,l]=S.ind.bb?boll(bars,20,2):[[],[]]; ls.bbu.setData(u); ls.bbl.setData(l);
  if(S.ind.rsi) rs.setData(rsi(bars));
  if(full||R.lastBarT!==last.time){ R.lastBarT=last.time; drawDraws(); if(full) drawMarks(); }
  const r=chart.timeScale().getVisibleLogicalRange(); if(r&&S.ind.rsi) rsiC.timeScale().setVisibleLogicalRange(r);
  legend(null); ui();
}
function drawMarks(){
  if(!cs) return; const by={}, m=ms();
  for(const mk of S.marks[S.sym]){ const t=aggT(mk.time); (by[t]=by[t]||[]).push({time:t,position:mk.position,shape:mk.shape,color:col(mk.c),text:mk.text}); }
  const first=S.data[S.sym][0].time;
  m.setMarkers(Object.keys(by).map(Number).filter(t=>t>=aggT(first)).sort((a,b)=>a-b).flatMap(t=>by[t]));
}
function drawPosLines(){
  if(!cs) return; R.posLines.forEach(l=>l.s.removePriceLine(l.o)); R.posLines=[]; const m=ms();
  for(const p of S.pos.filter(p=>p.sym===S.sym)){
    const add=(price,c,title,st)=>R.posLines.push({s:m,o:m.createPriceLine({price,color:c,lineWidth:1,lineStyle:st,axisLabelVisible:true,title})});
    add(p.entry,col('acc'),`${p.dir>0?'Long':'Short'} ${p.lev}×`,LW.LineStyle.Solid);
    if(p.sl!=null) add(p.sl,col('down'),'SL',LW.LineStyle.Dashed);
    if(p.tp!=null) add(p.tp,col('up'),'TP',LW.LineStyle.Dashed);
  }
}
function drawDraws(){
  if(!cs) return; R.draws.forEach(d=>d.k==='h'?d.s.removePriceLine(d.o):chart.removeSeries(d.o)); R.draws=[];
  const m=ms(), lastT=R.bars&&R.bars[R.bars.length-1].time, first=aggT(S.data[S.sym][0].time), c=col('acc2');
  for(const d of S.draws[S.sym]){
    if(d.k==='h'){ R.draws.push({k:'h',s:m,o:m.createPriceLine({price:d.p,color:c,lineWidth:2,lineStyle:LW.LineStyle.Solid,axisLabelVisible:true,title:''})}); continue; }
    const t1=aggT(d.t1), t2=aggT(d.t2); if(t1===t2||t1<first) continue;
    const k=(d.p2-d.p1)/(d.t2-d.t1), pts=[{time:t1,value:d.p1+k*(t1-d.t1)}];
    if(lastT>t1) pts.push({time:lastT,value:d.p1+k*(lastT-d.t1)});
    if(pts.length<2) continue;
    const s=chart.addLineSeries({color:c,lineWidth:2,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,autoscaleInfoProvider:()=>null});
    s.setData(pts); R.draws.push({k:'t',o:s});
  }
}
function onClick(prm){
  if(!R.mode||!prm.point||prm.time===undefined) return;
  const p=ms().coordinateToPrice(prm.point.y); if(p==null) return;
  if(R.mode==='h'){ S.draws[S.sym].push({k:'h',p}); S.st.draws++; setMode(null); }
  else if(!R.pending){ R.pending={t:prm.time,p}; hint('Jetzt den zweiten Punkt antippen'); return; }
  else { if(prm.time!==R.pending.t){ const [a,b]=prm.time>R.pending.t?[R.pending,{t:prm.time,p}]:[{t:prm.time,p},R.pending]; S.draws[S.sym].push({k:'t',t1:a.t,p1:a.p,t2:b.t,p2:b.p}); S.st.draws++; bump('trend'); } setMode(null); }
  buzz(10); drawDraws(); checkAch();
}
function setMode(m){ R.mode=m; R.pending=null; $('dH').classList.toggle('on',m==='h'); $('dT').classList.toggle('on',m==='t'); hint(m==='h'?'Tipp in den Chart, um eine Linie zu setzen':m==='t'?'Tipp auf den ersten Punkt der Trendlinie':''); }
function hint(t){ $('hint').textContent=t; $('hint').classList.toggle('show',!!t); }

/* ---------- Oberfläche ---------- */
function put(id,h){ if(R.h[id]!==h){ R.h[id]=h; $(id).innerHTML=h; } }
const SVG_SND_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const SVG_SND_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>';
function buildStatic(){
  $('assets').innerHTML=SYMS.map(s=>`<button class="asset" data-s="${s}" aria-label="${ASSETS[s].name}"><b><i style="background:var(--c-${ASSETS[s].cat})"></i>${s}</b><span class="num" id="ap-${s}"></span><span class="sotdb" id="sb-${s}"></span></button>`).join('');
  $('tfs').innerHTML=TFS.map(([v,l])=>`<button data-tf="${v}">${l}</button>`).join('');
  $('inds').innerHTML=[['sma','SMA'],['ema','EMA'],['bb','Bollinger'],['rsi','RSI'],['vol','Volumen']].map(([k,l])=>`<button data-i="${k}">${l}</button>`).join(' ');
  $('spd').innerHTML=SPEEDS.map(([v,l])=>`<button data-sp="${v}">${l}</button>`).join('');
  $('ctype').innerHTML=CTYPES.map(([v,l])=>`<button data-ct="${v}">${l}</button>`).join('');
  $('catSeg').innerHTML=CATS.map(([v,l])=>`<button data-cat="${v}">${l}</button>`).join('');
  $('tips').innerHTML=TIPS.map(([t,d])=>`<div class="tip"><b>${t}</b>${d}</div>`).join('');
  $('ver').textContent=window.Android?.version?.()||'';
}
function ui(){
  const lv=levelOf(S.xp), sym=S.sym, px=price(sym);
  R.lp=R.lp||{};
  for(const s of SYMS){ const ch=dayChg(s), e=$('ap-'+s), ul=unlocked(s), px2=price(s);
    if(R.lp[s]!=null&&px2!==R.lp[s]&&s!==sym){ const b=e.parentNode; b.classList.remove('tickup','tickdn'); void b.offsetWidth; b.classList.add(px2>R.lp[s]?'tickup':'tickdn'); } R.lp[s]=px2;
    const sb=$('sb-'+s); if(sb) sb.textContent=s===S.sotd?'⭐':'';
    e.textContent=ul?`${fmtP(price(s),s)} ${sgn(ch)}%`:`🔒 Level ${ASSETS[s].lvl}`; e.className='num '+(s===sym||!ul?'':ch>=0?'up':'down'); }
  document.querySelectorAll('[data-s]').forEach(b=>{ const s=b.dataset.s; b.classList.toggle('on',s===sym); b.classList.toggle('lock',!unlocked(s)); b.classList.toggle('hot',S.gen[s].nleft>0); });
  document.querySelectorAll('[data-tf]').forEach(b=>b.classList.toggle('on',+b.dataset.tf===S.tf));
  document.querySelectorAll('[data-i]').forEach(b=>b.classList.toggle('on',!!S.ind[b.dataset.i]));
  document.querySelectorAll('[data-sp]').forEach(b=>b.classList.toggle('on',+b.dataset.sp===S.speed));
  document.querySelectorAll('[data-ct]').forEach(b=>b.classList.toggle('on',b.dataset.ct===S.ctype));
  document.querySelectorAll('[data-cat]').forEach(b=>b.classList.toggle('on',b.dataset.cat===R.cat));
  { const sp=SPEEDS.find(x=>x[0]===S.speed)||SPEEDS[0], i=SPEEDS.indexOf(sp); $('spdBtn').textContent=`${'▸'.repeat(i+1)} ${sp[1]}`; $('spdBtn').classList.toggle('fast',i>=2); }
  $('dayLbl').textContent=`Tag ${S.day}`; $('dayBar').style.width=Math.min(100,S.idx/DAYLEN*100)+'%'; $('dayLeft').textContent=`${Math.max(0,DAYLEN-S.idx)} Kerzen`;
  const run=S.phase==='run';
  put('play', run?'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z"/></svg>');
  $('play').classList.toggle('run',run); $('play').classList.toggle('pulse',S.phase==='pause'); $('play').setAttribute('aria-label',run?'Pause':'Start');
  put('sndBtn', S.snd===false?SVG_SND_OFF:SVG_SND_ON);
  $('rsiWrap').classList.toggle('off',!S.ind.rsi);
  document.body.classList.toggle('simple',!S.pro);
  $('pro').classList.toggle('on',!!S.pro); $('vib').classList.toggle('on',S.vib!==false); $('snd').classList.toggle('on',S.snd!==false); $('npause').classList.toggle('on',!!S.npause);
  put('levSeg', LEVS.map(([v,l])=>`<button data-lev="${v}" ${lv<l?'disabled':''}>${v}×${lv<l?` <span class="lk">🔒${l}</span>`:''}</button>`).join(''));
  if(+$('lev').value>maxLev()) $('lev').value='1';
  document.querySelectorAll('[data-lev]').forEach(b=>b.classList.toggle('on',b.dataset.lev===$('lev').value));
  $('sheetHint').textContent=S.pro?'Tipp: Mit zwei Fingern kannst du den Chart zoomen.':'Zeitrahmen, Indikatoren und Zeichnen gibt es mit den Profi-Werkzeugen (Konto → Einstellungen).';
  $('stars').textContent='⭐'.repeat(Math.min(5,S.prestige||0)); const cm=comboMul(); $('combo').textContent=`🔥×${cm.toFixed(1).replace('.',',')}`; $('combo').classList.toggle('show',S.st.streak>=2);
  $('trailRow').classList.toggle('show',!!sh('trail'));
  const sb=$('shopBadge'); sb.className=wheelFree()?'show dot':'';
  const ph=phase(), ev=evt(); $('phaseLbl').textContent=ev?ev.i+' '+ev.n:ph.n; $('phaseLbl').className=ev?'gold':phCls(ph.id);
  const eq=equity(), dp=eq-S.dayStart;
  $('eq').textContent=fmtE(eq); $('dayPnl').textContent=`${sgn(dp)} € (${sgn(dp/S.dayStart*100)} %)`; $('dayPnl').className='num '+(dp>=0?'up':'down');
  tweenEq(eq); $('hdrPnl').textContent=`Heute ${sgn(dp)} € (${sgn(dp/S.dayStart*100)} %)`; $('hdrPnl').className='num '+(dp>=0?'up':'down');
  $('cash').textContent=fmtE(S.cash); $('best').textContent=S.best==null?'–':sgn(S.best)+' %'; $('maxEq').textContent=fmtE(S.st.maxEq,0);
  $('loginStreak').textContent=S.login?`${S.login.streak} ${S.login.streak===1?'Tag':'Tage'} (Rekord ${S.login.best})`:'–';
  $('lvl').textContent=`Level ${lv} · ${titleOf(lv)}`; $('lvlNum').textContent=lv; $('title').textContent=titleOf(lv);
  $('xpBar').style.width=((S.xp-xpFor(lv))/(xpFor(lv+1)-xpFor(lv))*100)+'%'; $('xp').textContent=`${S.xp} / ${xpFor(lv+1)} XP`;
  const st=+$('stake').value||0, lev=+$('lev').value, sl=+$('sl').value, tp=+$('tp').value;
  put('preview',!S.pro?`Automatisch: Stop-Loss ${$('sl').value} %, Take-Profit ${$('tp').value} %. Risiko <span class="num down">${fmtE(st*lev*sl/100)}</span>, Ziel <span class="num up">${fmtE(st*lev*tp/100)}</span>`:`Größe <span class="num">${fmtE(st*lev,0)}</span>`+($('useSl').checked?` · Risiko <span class="num down">${fmtE(st*lev*sl/100)}</span>`:'')+($('useTp').checked?` · Ziel <span class="num up">${fmtE(st*lev*tp/100)}</span>`:'')+` · Gebühr ${fmtE(st*lev*FEE)}`);
  const ul=unlocked(sym); $('buy').disabled=!ul; $('sell').disabled=!ul;
  const lim=S.pro&&$('useLim').checked; $('buy').firstChild.textContent=lim?'⏱ Long':'▲ Long'; $('sell').firstChild.textContent=lim?'⏱ Short':'▼ Short';
  $('buy').querySelector('small').textContent=lim?'als Limit-Order':'Kurs steigt'; $('sell').querySelector('small').textContent=lim?'als Limit-Order':'Kurs fällt';
  renderPositions();
  const tot=S.pos.reduce((a,p)=>a+Math.max(-p.stake,pnl(p)),0);
  if(!S.pos.length&&sym===S.sotd){ put('strip',`<span class="sotd">⭐ Aktie des Tages: +50 % XP auf Gewinne</span><span class="num">${fmtE(S.cash,0)} frei</span>`); } else
  put('strip',S.pos.length?`<span>${S.pos.length} offen · <b class="num ${tot>=0?'up':'down'}">${sgn(tot)} €</b></span><button data-tab="pos">Ansehen ›</button>`:`<span>${ASSETS[sym].name} · ${CATN[ASSETS[sym].cat]}</span><span class="num">${fmtE(S.cash,0)} frei</span>`);
  const pb=$('posBadge'); pb.textContent=S.pos.length; pb.classList.toggle('show',S.pos.length>0);
  const open_=S.mis.filter(m=>m.k<m.n).length+(daily().done?0:1), mb=$('misBadge'); mb.textContent=open_; mb.classList.toggle('show',open_>0);
  const nb=$('mktBadge'); nb.className=(S.news[0]&&S.news[0].id>R.seenNews&&curTab!=='mkt')?'show dot':'';
  if(curTab==='mis') renderProgress(); if(curTab==='shop') renderShop(true);
}
function tweenEq(target){
  if(R.eqShown==null){ R.eqShown=target; $('hdrEq').textContent=fmtE(target); return; }
  R.eqTarget=target; if(R.eqAnim) return;
  const stepf=()=>{ const d=R.eqTarget-R.eqShown; if(Math.abs(d)<0.01){ R.eqShown=R.eqTarget; R.eqAnim=null; } else { R.eqShown+=d*.25; R.eqAnim=requestAnimationFrame(stepf); } $('hdrEq').textContent=fmtE(R.eqShown); };
  R.eqAnim=requestAnimationFrame(stepf);
}
function renderPositions(){
  put('positions',S.pos.length?S.pos.map(p=>`<div class="pos"><div><span class="d ${p.dir>0?'l':'s'}">${p.dir>0?'LONG':'SHORT'}</span><b>${p.sym}</b> <span class="num" style="color:var(--mute);font-size:14px">${p.lev}× ${fmtE(p.stake,0)}</span>${p.news?' 📰':''}</div><span class="num pl" id="pv-${p.id}"></span><small class="num">ab ${fmtP(p.entry,p.sym)}${p.sl?' · SL '+fmtP(p.sl,p.sym):''}${p.tp?' · TP '+fmtP(p.tp,p.sym):''} · <span id="pp-${p.id}"></span></small><div class="btns">${p.stake>=100?`<button data-half="${p.id}">Halbe</button>`:''}<button data-be="${p.id}" id="be-${p.id}">Absichern</button><button data-c="${p.id}">Schließen</button></div></div>`).join(''):'<p class="empty">Keine offenen Positionen.<br>Geh auf „Handeln“ und tipp auf Long oder Short.</p>');
  $('closeAll').style.display=S.pos.length>1?'':'none';
  for(const p of S.pos){ const v=pnl(p), e=$('pv-'+p.id); if(!e) continue; e.textContent=sgn(v)+' €'; e.className='num pl '+(v>=0?'up':'down'); $('pp-'+p.id).textContent=sgn(v/p.stake*100)+' %';
    const be=$('be-'+p.id); if(be) be.style.display=(v>0&&p.sl!==p.entry)?'':'none'; }
}
function spark(sym,n=60){
  const d=S.data[sym], a=d.slice(-n).map(c=>c.close), mn=Math.min(...a), mx=Math.max(...a), r=mx-mn||1;
  const pts=a.map((v,i)=>`${(i/(a.length-1)*72).toFixed(1)},${(30-(v-mn)/r*28).toFixed(1)}`).join(' ');
  const up=a[a.length-1]>=a[0], c=up?'var(--up)':'var(--down)';
  return `<svg viewBox="0 0 72 32" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}
function renderMovers(){
  const l=SYMS.filter(unlocked).map(s=>[s,dayChg(s)]).sort((a,b)=>b[1]-a[1]);
  const row=([s,c])=>`<button class="mv" data-pick="${s}"><b>${s}${s===S.sotd?' ⭐':''}</b><span class="num ${c>=0?'up':'down'}">${sgn(c)} %</span></button>`;
  $('movers').innerHTML=`<h3>Top-Mover heute</h3><div><small>Gewinner</small>${l.slice(0,3).map(row).join('')}</div><div><small>Verlierer</small>${l.slice(-3).reverse().map(row).join('')}</div>`;
}
function renderMarkets(){
  renderMovers();
  const list=SYMS.filter(s=>R.cat==='all'||ASSETS[s].cat===R.cat).sort((a,b)=>(unlocked(b)-unlocked(a))||ASSETS[a].lvl-ASSETS[b].lvl);
  $('mktList').innerHTML=list.map(s=>{ const a=ASSETS[s], ul=unlocked(s), ch=dayChg(s);
    return `<button class="mk ${s===S.sym?'cur':''} ${ul?'':'lock'}" data-pick="${s}"><span class="ico ${a.cat}">${s.slice(0,2)}</span><span><b>${a.name}${S.gen[s].nleft>0?' 📰':''}</b><small>${ul?a.d:`🔒 ab Level ${a.lvl} · ${a.d}`}</small></span>${spark(s)}<span class="pr num">${fmtP(price(s),s)}<span class="${ch>=0?'up':'down'}">${sgn(ch)} %</span></span></button>`; }).join('');
  $('newsList').innerHTML=S.news.length?S.news.slice(0,25).map(n=>`<div class="nw"><span class="nt">T${n.day}<br>${hhmm(n.t)}</span><span style="flex:1">${esc(n.txt)}<em>${n.syms.slice(0,6).join(', ')}${n.syms.length>6?' …':''}</em></span><span class="ar ${n.dir>0?'up':n.dir<0?'down':''}">${n.rumor?'❓':n.dir>0?'▲':n.dir<0?'▼':'◆'}</span></div>`).join(''):'<p class="empty">Noch keine Nachrichten. Sobald der Handel läuft, kommen Eilmeldungen.</p>';
  if(S.news[0]) R.seenNews=S.news[0].id;
}
function renderOrders(){
  const O=S.orders||[]; $('orders').innerHTML=O.length?`<div class="card"><h3>⏱ Limit-Orders <small>verfallen bei Börsenschluss</small></h3>${O.map(o=>`<div class="row"><span>${o.dir>0?'Long':'Short'} ${o.sym} ${o.lev}× ${fmtE(o.stake,0)} bei ${fmtP(o.lim,o.sym)} <small class="mute">(jetzt ${fmtP(price(o.sym),o.sym)})</small></span><button data-oc="${o.id}" style="min-height:34px">✕</button></div>`).join('')}</div>`:'';
}
function renderPortfolio(){
  renderOrders(); renderHof();
  const L=S.st, h=[...L.eqHist, {d:S.day,eq:equity()}], vals=h.map(x=>x.eq), mn=Math.min(...vals), mx=Math.max(...vals), r=mx-mn||1, W=300, H=120;
  const pts=vals.map((v,i)=>[(vals.length===1?W:i/(vals.length-1)*W), H-6-(v-mn)/r*(H-16)]);
  const up=vals[vals.length-1]>=vals[0], c=up?'var(--up)':'var(--down)';
  const base=H-6-(START-mn)/r*(H-16);
  $('eqChart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="eg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>
    ${START>=mn&&START<=mx?`<line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--line)" stroke-dasharray="4 4"/>`:''}
    <path d="M0,${H} L${pts.map(p=>p.join(',')).join(' L')} L${W},${H} Z" fill="url(#eg)"/><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  $('eqHistLbl').textContent=`${fmtE(mn,0)} – ${fmtE(mx,0)}`;
  const wr=L.trades?L.wins/L.trades*100:0, aw=L.wins?L.sumWin/L.wins:0, al=L.losses?L.sumLoss/L.losses:0, pf=L.sumLoss?L.sumWin/L.sumLoss:(L.sumWin?99:0);
  const cells=[['Trades',L.trades],['Trefferquote',Math.round(wr)+' %'],['Gesamt',`<span class="${L.sumWin-L.sumLoss>=0?'up':'down'}">${sgn(L.sumWin-L.sumLoss,0)} €</span>`],['Profit-Faktor',pf.toLocaleString('de-DE',{maximumFractionDigits:2})],
    ['Ø Gewinn',`<span class="up">${sgn(aw,0)} €</span>`],['Ø Verlust',`<span class="down">${sgn(-al,0)} €</span>`],['Bester Trade',`<span class="up">${sgn(L.best,0)} €</span>`],['Schlechtester',`<span class="down">${sgn(L.worst,0)} €</span>`],
    ['Beste Serie',L.bestStreak],['Handelstage',L.days],['Plus-Tage-Serie',L.bestGreen],['Gezahlte Gebühren',fmtE(L.fees,0)],['Take-Profits',L.tp],['Stop-Losses',L.sl],['News-Gewinne',L.newsWins],['Long / Short',`${L.longWins} / ${L.shortWins}`]];
  $('statGrid').innerHTML=cells.map(([k,v])=>`<div><small>${k}</small><b class="num">${v}</b></div>`).join('');
  const ps=Object.entries(L.perSym).sort((a,b)=>b[1]-a[1]), mxa=Math.max(1,...ps.map(x=>Math.abs(x[1])));
  $('perSym').innerHTML=ps.length?ps.map(([s,v])=>`<div class="psrow"><b>${s}</b><div class="psbar"><i style="${v>=0?'left:50%':'right:50%'};width:${Math.abs(v)/mxa*50}%;background:var(--${v>=0?'up':'down'})"></i></div><span class="num ${v>=0?'up':'down'}" style="text-align:right">${sgn(v,0)} €</span></div>`).join(''):'<p class="empty">Noch keine abgeschlossenen Trades.</p>';
  put('log',S.journal.length?S.journal.map(j=>`<div><span>T${j.d} ${esc(j.txt)}</span>${j.v==null?'':`<span class="num ${j.v>=0?'up':'down'}">${sgn(j.v)} €</span>`}</div>`).join(''):'<p class="empty">Noch keine Trades.</p>');
}
function renderProgress(){
  const lv=levelOf(S.xp), D=daily(), ch=DAILY.find(c=>c.id===D.id), sk=dailyStreak();
  const nx=[]; const nl=lv+1;
  SYMS.filter(s=>ASSETS[s].lvl===nl).forEach(s=>nx.push(ASSETS[s].name)); LEVS.filter(x=>x[1]===nl).forEach(x=>nx.push(`Hebel ${x[0]}×`)); THEMES.filter(x=>x[2]===nl).forEach(x=>nx.push(`Thema ${x[1]}`)); if(BONUS[nl]) nx.push(BONUS[nl]);
  put('nextUnlock', `Nächster Rang: <b>${titleOf(nl)}</b>${nx.length?' · schaltet frei: '+nx.join(', '):''}`);
  const k=Math.min(D.k,ch.n), pct=k/ch.n*100;
  put('dailyCard',`<div class="ch-top"><span>⭐ Tages-Challenge</span><span>🔥 Serie ${sk}</span></div><div class="ch-t">${ch.t}</div><div class="bar thick"><i style="width:${pct}%;background:linear-gradient(90deg,var(--gold),var(--sma))"></i></div><div class="ch-foot"><span class="num">${ch.unit?fmtE(k,0)+' / '+fmtE(ch.n,0):k+' / '+ch.n}</span><span>${D.done?'✅ Geschafft! Morgen kommt die nächste':`Belohnung: ${fmtE(Math.min(3500,500*(sk+1)),0)} + 150 XP`}</span></div>`);
  put('missions',S.mis.map(m=>`<li class="${m.k>=m.n?'done':''}"><i>${m.k>=m.n?'✓':''}</i><span>${m.t}</span><em class="num">${Math.min(m.k,m.n)}/${m.n}</em></li>`).join(''));
  const got=ACH.filter(a=>S.ach[a.id]).length; $('achCount').textContent=`${got} / ${ACH.length}`;
  put('achGrid',ACH.map(a=>`<button class="ach ${S.ach[a.id]?'got':''}" data-ach="${a.id}"><span class="ai">${a.i}</span><span>${a.t}</span></button>`).join(''));
  put('ranks',TITLES.map((t,i)=>{ const l=i+1, un=[...SYMS.filter(s=>ASSETS[s].lvl===l&&l>1).map(s=>ASSETS[s].name), ...LEVS.filter(x=>x[1]===l&&l>1).map(x=>`Hebel ${x[0]}×`), ...THEMES.filter(x=>x[2]===l&&l>1).map(x=>`Thema ${x[1]}`), ...(BONUS[l]?[BONUS[l]]:[])];
    return `<div class="rk ${lv>=l?'got':''}"><span class="rn">${l}</span><span><b>${t}</b><small>${un.length?un.join(' · '):l===1?'Start: Nova, Aura, Krypton, Gold':'Ruhm und Ehre'} · ${xpFor(l)} XP</small></span></div>`; }).join(''));
  put('themes',THEMES.map(([id,n,l,c])=>{ const lk=id==='platin'?!(S.prestige>0):lv<l; return `<button class="th ${S.acc===id?'on':''} ${lk?'lock':''}" data-theme="${id}"><i style="background:${c}"></i>${lk?(id==='platin'?'🔒 Börsengang':'🔒 Lvl '+l):n}</button>`; }).join(''));
  renderLeague(); renderIpo(); renderCareer(); renderWeekly(); renderCards();
  put('avs',AVATARS.map(a=>`<button data-av="${a}" class="${(S.avatar||'🫵')===a?'on':''}">${a}</button>`).join(''));
  if(document.activeElement!==$('pname')) $('pname').value=S.name||'';
}
function applyAcc(){ if(S.acc&&S.acc!=='indigo') document.documentElement.dataset.acc=S.acc; else delete document.documentElement.dataset.acc; }
function save(){ try{ localStorage.setItem('kurslauf.v2', JSON.stringify(S,(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(9):v)); }catch(e){} }

/* ---------- Sammelkarten ---------- */
function cardTier(sym){ const w=(S.st.symWins||{})[sym]||0; let t=-1; CARD_T.forEach((c,i)=>{ if(w>=c[0]) t=i; }); return t; }
function checkCard(sym){
  S.cards=S.cards||{}; const t=cardTier(sym), had=S.cards[sym]??-1;
  if(t>had){ S.cards[sym]=t; const c=CARD_T[t]; gift(c[3]); addXp(40*(t+1),true); toast(`🃏 ${c[1]}-Karte: ${ASSETS[sym].name}! +${fmtE(c[3],0)}`,'gold'); snd('ach'); confetti(60); checkAch(); }
}
function renderCards(){
  S.cards=S.cards||{}; const got=SYMS.filter(s=>(S.cards[s]??-1)>=0).length;
  put('cardsCard',`<h3>🃏 Sammelkarten <small>${got} / ${SYMS.length}</small></h3><p class="mute" style="margin:0 0 10px;font-size:13px">Gewinne Trades mit einem Wert, um seine Karte zu verbessern: Bronze (3), Silber (10), Gold (25), Diamant (60).</p><div class="cards">`+
    SYMS.map(s=>{ const t=S.cards[s]??-1, a=ASSETS[s], w=(S.st.symWins||{})[s]||0, nx=CARD_T[t+1];
      return `<div class="tc ${t>=0?'got':''}" style="--fr:${t>=0?CARD_T[t][2]:'var(--line)'}"><span class="ico ${a.cat}">${s.slice(0,2)}</span><b>${s}</b><small>${t>=0?CARD_T[t][1]:'—'}</small><i class="bar"><i style="width:${nx?Math.min(100,w/nx[0]*100):100}%"></i></i></div>`; }).join('')+'</div>');
}

/* ---------- Rekordtafel ---------- */
function hof(k, e){ S.hof=S.hof||{days:[],trades:[]}; const l=S.hof[k]; l.push(e); l.sort((a,b)=>b.v-a.v); l.splice(5); }
function renderHof(){
  const H=S.hof||{days:[],trades:[]}, medal=i=>['🥇','🥈','🥉','4.','5.'][i];
  const list=(l,f)=>l.length?l.map((e,i)=>`<div class="row"><span>${medal(i)} ${esc(e.t)}</span><span class="num up">${f(e.v)}</span></div>`).join(''):'<p class="empty" style="padding:8px">Noch keine Einträge.</p>';
  $('hofCard').innerHTML=`<h3>🏛️ Rekordtafel</h3><small class="mute">Beste Handelstage</small>${list(H.days.filter(e=>e.v>0),v=>sgn(v)+' %')}<small class="mute" style="display:block;margin-top:10px">Beste Trades</small>${list(H.trades,v=>sgn(v,0)+' €')}`;
}

/* ---------- Karriere ---------- */
function checkCareer(){
  if(R.busyCar) return; R.busyCar=true;
  while((S.career||0)<CAREER.length){ const c=CAREER[S.career]; let v=[0,1]; try{ v=c[2](S); }catch(e){}
    if(v[0]<v[1]) break;
    const n=S.career+1, xp=50*n; S.career=n; gift(c[3]); addXp(xp,true);
    queueOver({kind:'career', n, t:c[0], cash:c[3], xp}); }
  R.busyCar=false;
}
function renderCareer(){
  const n=S.career||0;
  if(n>=CAREER.length){ put('careerCard',`<div class="cr-top"><span>🎬 Karriere</span><span>Abgeschlossen</span></div><div class="cr-t">Du bist eine Börsenlegende!</div><div class="cr-d">Alle ${CAREER.length} Kapitel geschafft. Respekt.</div>`); return; }
  const c=CAREER[n]; let v=[0,1]; try{ v=c[2](S); }catch(e){}
  const k=Math.min(v[0],v[1]), money=v[1]>=1000&&/€/.test(c[1]);
  put('careerCard',`<div class="cr-top"><span>🎬 Karriere · Kapitel ${n+1}/${CAREER.length}</span><span>+${fmtE(c[3],0)}</span></div><div class="cr-t">${c[0]}</div><div class="cr-d">${c[1]}</div>
    <div class="bar thick"><i style="width:${k/v[1]*100}%;background:linear-gradient(90deg,var(--up),var(--acc))"></i></div>
    <div class="cr-foot"><span class="num">${money?fmtE(k,0)+' / '+fmtE(v[1],0):k.toLocaleString('de-DE')+' / '+v[1].toLocaleString('de-DE')}</span><span>+${50*(n+1)} XP</span></div>
    <div class="cr-path">${CAREER.map((_,i)=>`<i class="${i<n?'on':i===n?'cur':''}"></i>`).join('')}</div>`);
}

/* ---------- Wochenaufträge (echte Kalenderwoche) ---------- */
function weekKey(){ const d=new Date(); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d.toLocaleDateString('sv-SE'); }
function week(){
  const k=weekKey(); if(!S.week||S.week.key!==k){ const h=hash('wk'+k), ids=[...WEEKLY].sort((a,b)=>hash(a[0]+h)-hash(b[0]+h)).slice(0,3).map(x=>x[0]); S.week={key:k, ids, c:{}, done:{}, chest:false}; }
  return S.week;
}
function weekEv(type, v){
  const W=week(), c=W.c, add=(id,x)=>{ c[id]=(c[id]||0)+x; };
  if(type==='close'){ add('trades',1); if(v.net>0){ add('profit',v.net); add('wins',1); if(v.p.news) add('news',1); if(v.p.sym===S.sotd) add('sotd',1); if(v.p.dir<0) add('short',v.net); } if(v.why==='Take-Profit') add('tp',1); }
  if(type==='day'){ add('days',1); if(v>0) add('green',1); }
  for(const id of W.ids){ const w=WEEKLY.find(x=>x[0]===id); if(!W.done[id]&&(c[id]||0)>=w[2]){ W.done[id]=true; gift(3000); addXp(200); toast(`📅 Wochenauftrag geschafft: ${w[1]} (+3.000 €, +200 XP)`,'gold'); snd('level'); confetti(80); } }
}
function renderWeekly(){
  const W=week(), all=W.ids.every(id=>W.done[id]);
  const end=new Date(W.key); end.setDate(end.getDate()+7); const left=Math.max(0,Math.ceil((end-new Date())/864e5));
  put('weeklyCard',`<h3>📅 Wochenaufträge <small>noch ${left} ${left===1?'Tag':'Tage'}</small></h3>`+W.ids.map(id=>{ const w=WEEKLY.find(x=>x[0]===id), k=Math.min(W.c[id]||0,w[2]), money=['profit','short'].includes(id);
    return `<div class="wk ${W.done[id]?'done':''}"><span>${W.done[id]?'✅ ':''}${w[1]}</span><div class="bar"><i style="width:${k/w[2]*100}%"></i></div><em class="num">${money?fmtE(k,0):Math.floor(k)+'/'+w[2]}</em></div>`; }).join('')+
    `<button class="chest ${all&&!W.chest?'ready':''}" id="chestBtn" ${all&&!W.chest?'':'disabled'}>${W.chest?'🎁 Truhe geöffnet. Nächste Woche gibt es neue Aufträge':all?'🎁 Wochentruhe öffnen!':'🎁 Wochentruhe: alle 3 Aufträge schaffen'}</button>`);
}
function openChest(){
  const W=week(); if(W.chest||!W.ids.every(id=>W.done[id])) return; W.chest=true;
  const cash=8000+Math.floor(Math.random()*8)*1000, xp=400; gift(cash); addXp(xp,true); S.boost.shield=(S.boost.shield||0)+1;
  toast(`🎁 Truhe: +${fmtE(cash,0)}, +${xp} XP und ein Schutzschild!`,'gold'); snd('level'); confetti(220); coinBurst(30,$('chestBtn')); renderWeekly(); ui(); save();
}

/* ---------- Liga gegen KI-Trader ---------- */
function newSeason(tier, season){
  const names=[...BOTS].sort(()=>Math.random()-.5).slice(0,9);
  const bots=names.map(([n,i])=>({n,i,r:0,sk:(Math.random()-.4)*0.8}));
  S.league={tier, season, day:0, me:0, bots, last:null};
}
function league(){ if(!S.league) newSeason(0,1); return S.league; }
function standings(){ const L=league(); return [...L.bots.map(b=>({n:b.n,i:b.i,r:b.r})),{n:S.name||'Du',i:S.avatar||'🫵',r:L.me,me:true}].sort((a,b)=>b.r-a.r); }
function myRank(){ return standings().findIndex(x=>x.me)+1; }
function leagueDay(ret){
  const L=league(), before=myRank();
  L.me+=Math.max(-40,Math.min(40,ret));
  for(const b of L.bots){ const m=0.25+0.28*L.tier+b.sk; b.r+=m+gauss()*(1.6+0.25*L.tier); }
  L.day++; const after=myRank(); L.last=before-after;
  let out=`<div class="phasebox"><span class="mute">${LEAGUES[L.tier][1]} ${LEAGUES[L.tier][0]}-Liga · Tag ${L.day}/7</span><b>Platz ${after} von 10 ${L.last>0?`<span class="up">▲${L.last}</span>`:L.last<0?`<span class="down">▼${-L.last}</span>`:''}</b>${after<=3?'Du bist in der Aufstiegszone!':after>=8&&L.tier>0?'Achtung, Abstiegszone!':'Die Top 3 steigen am Saisonende auf.'}</div>`;
  if(L.day>=7){
    const rank=after, tier=L.tier; let nt=tier;
    if(rank<=3&&tier<LEAGUES.length-1){ nt=tier+1; S.st.promos++; }
    else if(rank>=8&&tier>0) nt=tier-1;
    if(rank===1) S.st.champs++;
    const cash=rank<=3?[0,6000,3500,2000][rank]*(1+tier):rank<=6?500*(1+tier):0, xp=rank<=3?[0,250,150,100][rank]:rank<=6?40:0;
    if(cash) S.cash+=cash; if(xp) addXp(xp);
    R.seasonEnd={kind:'season', season:L.season, tier, newTier:nt, rank, cash, xp};
    newSeason(nt, L.season+1); checkAch();
  }
  return out;
}
function renderLeague(){
  const L=league(), st=standings(), T=LEAGUES[L.tier];
  put('leagueCard',`<div class="lg-top"><span class="lgi">${T[1]}</span><span><b>${T[0]}-Liga</b><small>Saison ${L.season} · Tag ${L.day}/7 · Zählt: Tagesrendite in %</small></span></div>`+
    st.map((x,i)=>`<div class="lgrow ${x.me?'me':''} ${i<3&&L.tier<LEAGUES.length-1?'zu':''} ${i>=7&&L.tier>0?'zd':''}"><span class="rk2">${i+1}</span><span>${x.i}</span><span>${esc(x.n)}</span><span class="num ${x.r>=0?'up':'down'}">${sgn(x.r,1)} %</span></div>`).join('')+
    `<div class="lg-foot"><span>Grün: Aufstieg · Rot: Abstieg</span><span>Preisgeld bis ${fmtE(6000*(1+L.tier),0)}</span></div>`);
}

/* ---------- Shop ---------- */
const shopPrice = it => it.p[sh(it.id)];
function buyUpg(id){
  const it=SHOP.find(x=>x.id===id), pr=shopPrice(it); if(pr==null) return;
  if(S.cash<pr){ toast(`Dir fehlen noch ${fmtE(pr-S.cash,0)} freies Geld.`); buzz(30); return; }
  S.cash-=pr; S.dayStart-=pr; S.shop[id]=sh(id)+1; S.st.buys++;
  if(SHOP.every(x=>sh(x.id)>=x.p.length)) S.st.maxed=1;
  toast(`${it.i} ${it.t} Stufe ${sh(id)} gekauft!`,'gold'); snd('level'); buzz(30); coinBurst(12,$('shopCash'));
  checkAch(); renderShop(); ui(); save();
}
function buyBoost(id){
  const it=BOOST.find(x=>x.id===id);
  if(id==='xp2'&&S.boost.xp2===S.day||id==='nofee'&&S.boost.nofee===S.day){ toast('Läuft heute schon.'); return; }
  if(S.cash<it.p){ toast(`Dir fehlen noch ${fmtE(it.p-S.cash,0)} freies Geld.`); buzz(30); return; }
  S.cash-=it.p; S.dayStart-=it.p;
  if(id==='shield') S.boost.shield=(S.boost.shield||0)+1; else if(id==='spin'){ wheelState().extra++; } else S.boost[id]=S.day;
  toast(`${it.i} ${it.t} aktiviert`,'gold'); snd('coin'); buzz(20); renderShop(); ui(); save();
  if(id==='spin') openWheel();
}
function renderShop(light){
  $('shopCash').textContent=fmtE(S.cash,0)+' frei';
  if(light&&R.shopCashOnly) return;
  const W=wheelState(), free=wheelFree();
  put('wheelCard',`<span class="wi">🎡</span><div><b>Glücksrad</b><small>${free?'Dein Gratis-Dreh für heute wartet!':W.extra?`${W.extra} Extra-${W.extra===1?'Dreh':'Drehs'} übrig`:'Nächster Gratis-Dreh morgen'}${sh('wheel')?' · Goldenes Rad':''}</small></div><button id="spinBtn" class="${free||W.extra?'go2':''}" ${free||W.extra?'':'disabled'}>Drehen</button>`);
  put('boostGrid',BOOST.map(b=>{ const act=b.id==='shield'?S.boost.shield>0:(b.id!=='spin'&&S.boost[b.id]===S.day);
    return `<button class="bst ${act?'act':''}" data-boost="${b.id}"><span class="bi">${b.i}</span><b>${b.t}</b><small>${b.d}</small><span class="pr">${act?(b.id==='shield'?`aktiv (${S.boost.shield}×) · +1 für ${fmtE(b.p,0)}`:'✓ aktiv'):fmtE(b.p,0)}</span></button>`; }).join(''));
  put('shopList',SHOP.map(it=>{ const lv=sh(it.id), mx=it.p.length, pr=it.p[lv];
    return `<div class="shp"><span class="si">${it.i}</span><b>${it.t}</b><p>${it.d}</p><div class="sf"><span class="pips">${it.p.map((_,i)=>`<i class="${i<lv?'on':''}"></i>`).join('')}</span><button data-buy="${it.id}" ${lv>=mx?'disabled':''}>${lv>=mx?'Maximal':fmtE(pr,0)}</button></div></div>`; }).join(''));
}

/* ---------- Glücksrad ---------- */
function wheelState(){ if(!S.wheel) S.wheel={date:null, extra:0}; return S.wheel; }
function wheelFree(){ return wheelState().date!==today(); }
function wheelSegs(){ return WHEEL.map(w=>{ const x=[...w]; if(sh('wheel')){ if(x[1]==='cash'&&x[2]<10000) x[2]*=2; if(x[1]==='xp') x[2]*=2; if(x[2]===10000) x[3]=3; x[0]=x[1]==='cash'?(x[2]>=10000?'JACKPOT '+x[2].toLocaleString('de-DE')+' €':x[2].toLocaleString('de-DE')+' €'):x[1]==='xp'?x[2]+' XP':x[0]; } return x; }); }
function openWheel(){
  const W=wheelState(); if(!wheelFree()&&!W.extra){ toast('Heute schon gedreht. Morgen gibt es einen neuen Gratis-Dreh.'); return; }
  const wasRun=S.phase==='run'; if(wasRun) setRun(false);
  R.overClosable=false;
  showOver(`<div class="center"><div class="kicker">Glücksrad</div><h2>Viel Glück!</h2></div><div class="wheelbox"><div class="ptr"></div><canvas id="wheelC" width="600" height="600"></canvas><div class="hub">🎡</div></div><div class="prize" id="prize"></div><button class="primary" id="spinGo">Drehen!</button>`);
  const segs=wheelSegs(); drawWheel(segs,0);
  $('spinGo').onclick=()=>{
    if(wheelFree()) W.date=today(); else W.extra--;
    S.st.spins++; $('spinGo').disabled=true; save();
    const tot=segs.reduce((a,x)=>a+x[3],0); let r=Math.random()*tot, idx=0; for(;idx<segs.length;idx++){ if((r-=segs[idx][3])<0) break; }
    const n=segs.length, segA=2*Math.PI/n, target=-(idx+.5)*segA+ (Math.random()-.5)*segA*.6, total=Math.PI*2*(5+Math.floor(Math.random()*2))+target;
    const t0=performance.now(), dur=4200; let lastSeg=-1;
    const anim=now=>{ const t=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-t,4), a=total*e; drawWheel(segs,a);
      const cur=Math.floor(((-a%(2*Math.PI))+2*Math.PI)%(2*Math.PI)/segA); if(cur!==lastSeg){ lastSeg=cur; tone(1400,.03,'square',.04); buzz(5); }
      if(t<1) requestAnimationFrame(anim); else winWheel(segs[idx], wasRun); };
    requestAnimationFrame(anim);
  };
}
function drawWheel(segs,a){
  const c=$('wheelC'); if(!c) return; const x=c.getContext('2d'), n=segs.length, R0=290, segA=2*Math.PI/n;
  x.clearRect(0,0,600,600); x.save(); x.translate(300,300); x.rotate(a-Math.PI/2);
  segs.forEach((sg,i)=>{ x.beginPath(); x.moveTo(0,0); x.arc(0,0,R0,i*segA,(i+1)*segA); x.closePath(); x.fillStyle=col(sg[4]); x.globalAlpha=i%2?0.85:1; x.fill(); x.globalAlpha=1; x.strokeStyle=col('card'); x.lineWidth=4; x.stroke();
    x.save(); x.rotate((i+.5)*segA); x.textAlign='right'; x.fillStyle='#fff'; x.font=`700 ${sg[0].length>12?22:28}px "Space Grotesk", sans-serif`; x.shadowColor='rgba(0,0,0,.35)'; x.shadowBlur=4; x.fillText(sg[0].replace('JACKPOT ','★ '),R0-22,10); x.restore(); });
  x.beginPath(); x.arc(0,0,R0,0,7); x.lineWidth=10; x.strokeStyle=col('ink'); x.stroke();
  for(let i=0;i<n;i++){ x.save(); x.rotate(i*segA); x.beginPath(); x.arc(R0-2,0,6,0,7); x.fillStyle=col('gold'); x.fill(); x.restore(); }
  x.restore();
}
function winWheel(sg, wasRun){
  const [label,kind,val]=sg; let txt=label;
  if(kind==='cash'){ gift(val); if(val>=10000){ S.st.jackpots++; txt='🤑 JACKPOT! +'+fmtE(val,0); confetti(260); shake(); } else { txt='+'+fmtE(val,0); confetti(90); } coinBurst(Math.min(30,6+val/300),$('prize')); }
  else if(kind==='xp'){ addXp(val,true); txt='+'+val+' XP'; confetti(90); }
  else { if(val==='shield') S.boost.shield=(S.boost.shield||0)+1; else S.boost[val]=S.day; txt=label+' aktiviert!'; confetti(90); }
  $('prize').textContent=txt; snd('win'); setTimeout(()=>snd('level'),250); buzz(40);
  const b=$('spinGo'); b.disabled=false; b.textContent=wasRun?'Weiter handeln':'Super';
  b.onclick=()=>{ hideOver(); renderShop(); checkAch(); ui(); save(); if(!nextOver()&&wasRun) setRun(true); };
}

/* ---------- Börsengang (Prestige) ---------- */
const IPO_AT = () => 100000*(1+(S.prestige||0));
function renderIpo(){
  const eq=equity(), need=IPO_AT(), ok=eq>=need&&!S.pos.length;
  put('ipoCard',`<h3>🔔 Börsengang ${S.prestige?`<small>${'⭐'.repeat(S.prestige)} · +${25*S.prestige} % XP</small>`:''}</h3><p>Erreiche <b class="num">${fmtE(need,0)}</b> und bring deine Firma an die Börse. Dafür startest du mit 10.000 € neu, bekommst aber dauerhaft +25 % XP, einen Stern und das Platin-Thema. Level, Abzeichen, Upgrades und Liga bleiben.</p>
    <div class="bar thick" style="margin-bottom:10px"><i style="width:${Math.min(100,eq/need*100)}%;background:linear-gradient(90deg,var(--gold),var(--sma))"></i></div>
    <button id="ipoBtn" class="${ok?'ready':''}" ${ok?'':'disabled'}>${ok?'Jetzt an die Börse gehen':S.pos.length&&eq>=need?'Erst alle Positionen schließen':`Noch ${fmtE(need-eq,0)}`}</button>`);
}
function doIpo(){
  const eq=equity(); if(eq<IPO_AT()||S.pos.length) return;
  setRun(false); S.prestige=(S.prestige||0)+1; const st=START+2500*S.prestige;
  S.cash=st; S.dayStart=st; S.st.eqHist.push({d:S.day,eq:st}); queueOver({kind:'ipo', n:S.prestige, eq, start:st}); checkAch(); renderProgress(); ui(); save();
}

/* ---------- Navigation ---------- */
let curTab='trade';
function tab(name){
  curTab=name;
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('on',p.id==='pg-'+name));
  document.querySelectorAll('.tabbar [data-tab]').forEach(b=>b.classList.toggle('cur',b.dataset.tab===name));
  const pg=$('pg-'+name); if(pg) pg.scrollTop=0;
  if(name==='mkt') renderMarkets(); if(name==='pos') renderPortfolio(); if(name==='mis'||name==='acc') renderProgress(); if(name==='shop') renderShop();
  ui();
}
function sheet(on){ $('sheet').classList.toggle('show',on); $('scrim').classList.toggle('show',on); }
function selectSym(s){ S.sym=s; if($('useLim').checked) $('lim').value=String(+price(s).toFixed(ASSETS[s].dec)); setMode(null); drawPosLines(); render(true); drawMarks(); drawDraws(); buzz(6); }
window.appBack=()=>{
  if(R.overClosable&&$('over').classList.contains('show')){ $('ok')?.click(); return true; }
  if($('sheet').classList.contains('show')){ sheet(false); return true; }
  if(R.mode){ setMode(null); return true; }
  if(curTab!=='trade'){ tab('trade'); return true; }
  save(); return false;
};

function bind(){
  document.addEventListener('click',e=>{
    const b=e.target.closest('button'); if(!b) return;
    ac(); if(!b.matches('#buy,#sell,[data-c],[data-half]')) snd('tap');
    if(b.dataset.tab){ tab(b.dataset.tab); buzz(6); }
    else if(b.dataset.pick){ selectSym(b.dataset.pick); tab('trade'); $('newsbar').className='newsbar'; }
    else if(b.dataset.st){ const lev=+$('lev').value; const v=b.dataset.st==='max'?Math.floor(S.cash/(1+lev*FEE)/50)*50:b.dataset.st==='half'?Math.floor(S.cash/2/50)*50:+b.dataset.st; $('stake').value=Math.max(50,v); ui(); buzz(6); }
    else if(b.dataset.lev){ $('lev').value=b.dataset.lev; ui(); buzz(6); }
    else if(b.dataset.s){ selectSym(b.dataset.s); }
    else if(b.dataset.tf){ S.tf=+b.dataset.tf; render(true); drawMarks(); }
    else if(b.dataset.i){ S.ind[b.dataset.i]=!S.ind[b.dataset.i]; render(true); }
    else if(b.dataset.sp){ S.speed=+b.dataset.sp; if(S.phase==='run') setRun(true); else ui(); }
    else if(b.dataset.ct){ setCtype(b.dataset.ct); }
    else if(b.dataset.cat){ R.cat=b.dataset.cat; renderMarkets(); ui(); }
    else if(b.dataset.c){ const p=S.pos.find(q=>q.id===+b.dataset.c); if(p){ close(p,price(p.sym),'Manuell'); ui(); renderPortfolio(); } }
    else if(b.dataset.half){ const p=S.pos.find(q=>q.id===+b.dataset.half); if(p){ closeHalf(p); renderPortfolio(); } }
    else if(b.dataset.be){ const p=S.pos.find(q=>q.id===+b.dataset.be); if(p) breakEven(p); }
    else if(b.dataset.ach){ const a=ACH.find(x=>x.id===b.dataset.ach); toast(`${a.i} ${a.t}: ${a.d}${S.ach[a.id]?` · erreicht an Tag ${S.ach[a.id]}`:''}`, S.ach[a.id]?'gold':''); }
    else if(b.dataset.theme){ const th=THEMES.find(x=>x[0]===b.dataset.theme); if(th[0]==='platin'?!(S.prestige>0):levelOf(S.xp)<th[2]){ toast(th[0]==='platin'?'Platin gibt es nach deinem ersten Börsengang.':`Thema ${th[1]} gibt es ab Level ${th[2]}.`); return; } S.acc=th[0]; applyAcc(); renderProgress(); save(); }
    else if(b.dataset.buy){ buyUpg(b.dataset.buy); }
    else if(b.dataset.prog){ if(S.prog&&S.prog.day===S.day&&S.idx<10){ S.prog.pick=b.dataset.prog; document.querySelectorAll('[data-prog]').forEach(x=>x.classList.toggle('on',x===b)); buzz(10); save(); } else toast('Tipps gehen nur vor bzw. ganz am Anfang des Tages.'); }
    else if(b.dataset.oc){ cancelOrder(+b.dataset.oc); }
    else if(b.dataset.av){ S.avatar=b.dataset.av; renderProgress(); buzz(8); save(); }
    else if(b.id==='chestBtn'){ openChest(); }
    else if(b.dataset.boost){ buyBoost(b.dataset.boost); }
    else if(b.id==='spinBtn'){ openWheel(); }
    else if(b.id==='ipoBtn'){ if(!R.ipoArm){ R.ipoArm=true; b.textContent='Sicher? Nochmal tippen'; setTimeout(()=>{R.ipoArm=false; renderIpo(); R.h.ipoCard=null; renderIpo();},3000); return; } R.ipoArm=false; doIpo(); }
    if(b.id==='dH'||b.id==='dT') sheet(false);
  });
  $('play').onclick=()=>{ buzz(10); if(S.phase==='end') return; if(S.phase==='intro'){ setRun(true); return; } setRun(S.phase!=='run'); };
  $('spdBtn').onclick=()=>{ const i=SPEEDS.findIndex(x=>x[0]===S.speed); S.speed=SPEEDS[(i+1)%SPEEDS.length][0]; buzz(8); if(S.phase==='run') setRun(true); else ui(); toast(`Tempo: ${SPEEDS.find(x=>x[0]===S.speed)[1]}`); save(); };
  $('pname').addEventListener('input',e=>{ S.name=e.target.value.trim().slice(0,16); save(); });
  $('acctBtn').onclick=()=>tab('acc'); $('gearBtn').onclick=()=>tab('acc');
  $('sndBtn').onclick=()=>{ S.snd=S.snd===false; ui(); snd('coin'); save(); };
  $('toolsBtn').onclick=()=>sheet(true); $('scrim').onclick=()=>sheet(false);
  $('vib').onclick=()=>{ S.vib=S.vib===false; ui(); buzz(15); save(); };
  $('snd').onclick=()=>{ S.snd=S.snd===false; ui(); snd('coin'); save(); };
  $('npause').onclick=()=>{ S.npause=!S.npause; ui(); save(); };
  const stepStake=d=>{ const v=(+$('stake').value||0)+d; $('stake').value=Math.max(50,Math.round(v/50)*50); ui(); buzz(6); };
  $('stMinus').onclick=()=>stepStake(-250); $('stPlus').onclick=()=>stepStake(250);
  $('pro').onclick=()=>{ S.pro=!S.pro; if(!S.pro){ S.tf=1; S.ind={sma:true,ema:false,bb:false,rsi:false,vol:false}; $('lev').value='1'; $('useSl').checked=true; $('useTp').checked=true; setMode(null); } render(true); };
  $('buy').onclick=()=>open(1); $('sell').onclick=()=>open(-1);
  $('closeAll').onclick=()=>{ for(const p of [...S.pos]) close(p,price(p.sym),'Manuell'); ui(); renderPortfolio(); };
  $('dH').onclick=()=>setMode(R.mode==='h'?null:'h'); $('dT').onclick=()=>setMode(R.mode==='t'?null:'t');
  $('dX').onclick=()=>{ S.draws[S.sym]=[]; setMode(null); drawDraws(); };
  let armed=false;
  $('reset').onclick=()=>{ if(!armed){ armed=true; $('reset').textContent='Sicher? Nochmal tippen'; buzz(20); setTimeout(()=>{armed=false;$('reset').textContent='Zurücksetzen';},3000); return; }
    setRun(false); R.draws.forEach(d=>d.k==='h'?d.s.removePriceLine(d.o):chart.removeSeries(d.o)); R.draws=[]; newGame(); applyAcc(); R.h={}; drawPosLines(); render(true); drawMarks(); tab('trade'); loginCheck(); intro(); save(); };
  ['stake','lev','sl','tp','useSl','useTp'].forEach(id=>$(id).addEventListener('input',ui));
  $('useLim').addEventListener('change',()=>{ if($('useLim').checked) $('lim').value=String(+price(S.sym).toFixed(ASSETS[S.sym].dec)); $('lim').disabled=!$('useLim').checked; ui(); });
  $('stake').addEventListener('focus',e=>e.target.select());
  document.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&e.target.matches('input')){ e.target.blur(); return; }
    if(e.target.matches('input,select')||e.metaKey||e.ctrlKey) return;
    const k=e.key.toLowerCase();
    if(k===' '){ e.preventDefault(); if(S.phase==='intro') setRun(true); else if(S.phase!=='end') setRun(S.phase!=='run'); }
    else if(k==='b') open(1); else if(k==='s') open(-1);
  });
  setInterval(save,8000); addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){ if(S.phase==='run') setRun(false); save(); } });
}

function start(){
  let saved=null;
  try{ const j=JSON.parse(localStorage.getItem('kurslauf.v2')); if(j&&j.gen&&j.data&&j.v===2) saved=j; }catch(e){}
  if(saved){ migrate(saved); if(S.phase==='run') S.phase='pause'; } else newGame();
  R.live=true; R.booting=true; applyAcc();
  buildStatic(); makeCharts(); bind(); theme(); render(true); checkAch();
  const bonus=loginBonus(); daily();
  const bline=bonus?`<div class="phasebox">🎁 <b>Täglicher Bonus: +${fmtE(bonus,0)}</b>Login-Serie: ${S.login.streak} ${S.login.streak===1?'Tag':'Tage'}. Komm morgen wieder, der Bonus wächst bis 1.400 €.</div>`:'';
  if(saved&&S.oldVer!==5) toast('Kurslauf 3.1: Karriere, Wochenaufträge, Profil und Aktie des Tages!','gold');
  if(R.catchUp){ const c=R.catchUp; gift(c.cash); addXp(c.xp,true); queueOver({kind:'career', n:c.n, t:`${c.n} Kapitel nachgeholt`, cash:c.cash, xp:c.xp}); }
  ticker();
  if(wheelFree()) setTimeout(()=>toast('🎡 Dein Gratis-Dreh am Glücksrad wartet im Shop!','gold'),1500);
  if(S.phase==='intro') intro(bline);
  else if(S.phase==='end'){ S.day++; startDayData(); S.phase='intro'; intro(bline); }
  else { showOver(`<div class="kicker">Handelstag ${S.day}</div><h2>Willkommen zurück</h2>${bline}${evt()?`<div class="phasebox evbox"><span class="mute">Event-Tag!</span><b>${evt().i} ${evt().n}</b>${evt().d}</div>`:''}${S.idx<10?progBox():''}<p>Noch ${DAYLEN-S.idx} Kerzen bis Börsenschluss.${S.pos.length===1?' Deine Position ist noch offen.':S.pos.length?` Deine ${S.pos.length} Positionen sind noch offen.`:''}</p><div class="phasebox"><span class="mute">Marktphase</span><b class="${phCls(phase().id)}">${phase().n}</b>${phase().d}</div><button class="primary" id="go">Weiter handeln</button>`); $('go').onclick=()=>setRun(true); }
  R.booting=false;
  window.__kl={get S(){return S;}, step, makeNews, flashCrash, addXp, endDay, save, openWheel, coinBurst, doIpo};
}
if(!LW){ document.body.insertAdjacentHTML('afterbegin','<p style="padding:16px">Die Chart-Bibliothek konnte nicht geladen werden.</p>'); }
else start();
}
