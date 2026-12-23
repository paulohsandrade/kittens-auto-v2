(()=>{
/* t130 probe (ERA_PLAN P1 step A, read-only): estimated time to 130 kittens and which purchases shorten it.
   T = time until every resource for the cheapest housing mix to 130 is produced, all resources in parallel at
   current per-second income (jobs fixed). Crafted prices expand to inputs (craft ratio, stock used first).
   Titanium = stock + natural income, the rest from zebra trades (each costs gold, catpower, 50 slabs; Ti per trade
   from diplomacy.js:961-970). A price above a resource's cap makes that resource 1.5x slower (storage first).
   Action value dT = T(now) - T(after paying the action and its missing tech/upgrade chain, with its effect).
   Effects are measured by applying the action to the live game (val/researched/ship count), game.updateCaches(),
   then reverting; nothing is bought. */
const tps=game.ticksPerSecond||5, tpd=game.calendar.ticksPerDay||10, YEAR=400*tpd/tps, TARGET=130;
const R=n=>game.resPool.get(n);
let FLEX=true; /* true: job-made resources share all non-farmer kittens (script moves jobs); false: current jobs fixed */
const HOUSE={hut:2,logHouse:1,mansion:1};
const zeb=game.diplomacy.get('zebras');
const fy=x=>isFinite(x)?Math.round(x/YEAR*10)/10:(x>0?'unreachable':'-inf');
const craftOf=n=>{ if(n==='wood') return null; const c=game.workshop.getCraft(n); return c&&c.prices?c:null; };
function rateOf(n){
  let r=game.getResourcePerTick(n,true)*tps;
  if(n==='starchart'&&game.science.get('astronomy').researched){
    const ec=(0.0025+game.getEffect('starEventChance'))*(1+game.getEffect('timeRatio')*0.25);
    r+=ec*tps/tpd;
  }
  return Math.max(0,r||0);
}
function tiPerTrade(s){
  if(!zeb||!zeb.unlocked) return 0;
  const st=Math.min(0,game.diplomacy.getFinalStanding(zeb));
  const tp=game.bld.getBuildingExt('tradepost').meta.effects;
  const rel=game.getEffect('zebraRelationModifier')*((tp&&tp.tradeRatio)||0);
  return (1+st)*(1.5+0.03*s)*(1+rel)*game.diplomacy.getTradeVolume()*Math.min(1,0.15+0.0035*s);
}
function snap(){
  const rate={},stock={},cap={};
  for(const r of game.resPool.resources){ rate[r.name]=rateOf(r.name); stock[r.name]=r.value; cap[r.name]=r.maxValue; }
  const tradeIn={gold:game.diplomacy.getGoldCost(),manpower:game.diplomacy.getManpowerCost()};
  if(zeb) for(const b of zeb.buys||[]) tradeIn[b.name]=(tradeIn[b.name]||0)+b.val;
  const hr=game.getEffect('hunterRatio')+game.village.getEffectLeader('manager',0);
  const ws={}; for(const j of game.village.jobs){ if(!j.unlocked) continue; for(const n in (j.modifiers||{})){ if(n==='catnip'||n==='gold'||ws[n]) continue;
    const w=kgAuto.dbg.costWS([{name:n,val:1}]); if(w>0&&isFinite(w)) ws[n]=w; } }
  const farmers=(game.village.getJob('farmer')||{}).value||0;
  return {rate,stock,cap,tpt:tiPerTrade(R('ship').value),tradeIn,cr:{},mpPerFur:100/(40+32.5*hr),ws,pool:Math.max(1,game.village.getKittens()-farmers)};
}
function expand(sn,top){
  const need=Object.assign({},top), used={};
  for(let g=0,ch=true;ch&&g<25;g++){ ch=false;
    for(const n of Object.keys(need)){ const c=n==='furs'?{prices:[{name:'manpower',val:sn.mpPerFur}]}:craftOf(n); if(!c) continue;
      const have=Math.max(0,(sn.stock[n]||0)-(used[n]||0)), take=Math.min(have,need[n]);
      used[n]=(used[n]||0)+take; const rest=need[n]-take; delete need[n]; ch=true;
      if(!(rest>0)) continue;
      if(sn.cr[n]===undefined) sn.cr[n]=n==='furs'?0:game.getResCraftRatio(n);
      const k=rest/(1+sn.cr[n]);
      for(const p of c.prices) need[p.name]=(need[p.name]||0)+p.val*k;
    } }
  return need;
}
function T(sn,top,capRes){
  const ti=Math.max(0,(top.titanium||0)-(sn.stock.titanium||0));
  const rest=Object.assign({},top); delete rest.titanium;
  let out=null, Tt=0;
  for(let it=0;it<3;it++){
    const left=Math.max(0,ti-(sn.rate.titanium||0)*Tt);
    const trades=left>0?(sn.tpt>0?left/sn.tpt:Infinity):0;
    const nd=Object.assign({},rest);
    let tiT=0;
    if(isFinite(trades)){ if(trades>0) for(const k in sn.tradeIn) nd[k]=(nd[k]||0)+trades*sn.tradeIn[k]; }
    else tiT=(sn.rate.titanium>0)?ti/sn.rate.titanium:Infinity;
    const base=expand(sn,nd);
    const times={}; let tmax=tiT, bind=tiT>0?'titanium':null, sum=0, jobWS=0, jobTop=null, jobTopWS=0;
    if(tiT>0) times.titanium=tiT;
    for(const n in base){ const miss=base[n]-(sn.stock[n]||0); if(!(miss>0)) continue;
      const cm=(capRes&&capRes.has(n))?1.5:1;
      if(FLEX&&sn.ws[n]){ const w=miss*sn.ws[n]*cm; jobWS+=w; sum+=w/sn.pool; if(w>jobTopWS){ jobTopWS=w; jobTop=n; } continue; }
      let t=sn.rate[n]>0?miss/sn.rate[n]:Infinity; t*=cm;
      times[n]=t; sum+=isFinite(t)?t:1e12; if(t>tmax){ tmax=t; bind=n; } }
    if(jobWS>0){ const jt=jobWS/sn.pool; times['jobs('+jobTop+')']=jt; if(jt>tmax){ tmax=jt; bind='jobs('+jobTop+')'; } }
    out={T:tmax,bind,times,trades,sum};
    if(!(sn.rate.titanium>0)||!isFinite(tmax)) break; Tt=tmax;
  }
  return out;
}
function addPrices(needs,prices,sn,capRes,mult){ mult=mult||1;
  for(const p of prices){ needs[p.name]=(needs[p.name]||0)+p.val*mult; if(sn.cap[p.name]>0&&p.val*mult>sn.cap[p.name]) capRes.add(p.name); } }
function plan(sn,baseNeeds,capIn){
  const needs=Object.assign({},baseNeeds), capRes=new Set(capIn||[]); let cap=game.village.maxKittens;
  const extra={hut:0,logHouse:0,mansion:0}; let cur=T(sn,needs,capRes); let g=0;
  let blk=[];
  while(cap<TARGET&&g++<300){ let best=null; blk=[];
    for(const n in HOUSE){ const b=game.bld.get(n); if(!b||!b.unlocked) continue;
      let pr; try{ pr=game.bld.getPrices(n,extra[n]); }catch(e){ continue; }
      const nd=Object.assign({},needs), cr2=new Set(capRes); addPrices(nd,pr,sn,cr2);
      const r=T(sn,nd,cr2); if(!isFinite(r.T)){ blk.push(n+':'+Object.keys(r.times).filter(x=>!isFinite(r.times[x])).join('+')); continue; }
      const sc=((r.T-cur.T)+0.001*(r.sum-cur.sum))/HOUSE[n];
      if(!best||sc<best.sc) best={n,sc,nd,cr2,r}; }
    if(!best){ for(const n in HOUSE){ const b=game.bld.get(n); if(b&&!b.unlocked) blk.push(n+':locked'+(bldBy[n]?'('+bldBy[n]+')':'')); }
      return {T:Infinity,bind:'BLOCKED '+(blk.join(' ')||'no housing'),extra,cap,reach:false,times:cur.times,trades:cur.trades}; }
    Object.assign(needs,best.nd); best.cr2.forEach(x=>capRes.add(x)); cur=best.r; extra[best.n]++; cap+=HOUSE[best.n]; }
  return {T:cur.T,bind:cur.bind,extra,cap,reach:cap>=TARGET,times:cur.times,trades:cur.trades};
}
/* --- chains: which tech/upgrade unlocks what --- */
const techBy={},upgBy={},bldBy={};
for(const t of game.science.techs){ const u=t.unlocks||{};
  (u.tech||[]).forEach(x=>{ techBy[x]=techBy[x]||t.name; });
  (u.upgrades||[]).forEach(x=>{ upgBy[x]=upgBy[x]||{type:'tech',name:t.name}; });
  (u.buildings||[]).forEach(x=>{ bldBy[x]=bldBy[x]||t.name; }); }
for(const w of game.workshop.upgrades){ ((w.unlocks||{}).upgrades||[]).forEach(x=>{ upgBy[x]=upgBy[x]||{type:'upg',name:w.name}; }); }
function techChain(name,out){ const t=game.science.get(name); if(!t||t.researched||out.some(o=>o.item===t)) return out;
  if(!t.unlocked&&techBy[name]) techChain(techBy[name],out); out.push({type:'tech',item:t}); return out; }
function upgChain(name,out){ const u=game.workshop.get(name); if(!u||u.researched||out.some(o=>o.item===u)) return out;
  if(!u.unlocked&&upgBy[name]){ const p=upgBy[name]; if(p.type==='tech') techChain(p.name,out); else upgChain(p.name,out); }
  out.push({type:'upg',item:u}); return out; }
/* apply a chain (list of {type,item}) to the live game; returns undo */
function applyChain(chain){
  const undo=[];
  for(const c of chain){ const it=c.item;
    if(c.type==='tech'||c.type==='upg'||c.type==='pol'){ const was=it.researched; it.researched=true; undo.push(()=>{ it.researched=was; });
      if(c.type==='tech'){ for(const bn of ((it.unlocks||{}).buildings||[])){ const b=game.bld.get(bn); if(b&&!b.unlocked){ b.unlocked=true; undo.push(()=>{ b.unlocked=false; }); } } } }
    else if(c.type==='bld'){ const b=it, v=b.val, on=b.on, un=b.unlocked; b.val+=c.n||1; if(typeof b.on==='number') b.on+=c.n||1; b.unlocked=true; undo.push(()=>{ b.val=v; b.on=on; b.unlocked=un; }); }
    else if(c.type==='ship'){ const r=R('ship'), v=r.value; r.value+=c.n; undo.push(()=>{ r.value=v; }); } }
  return ()=>{ for(let i=undo.length-1;i>=0;i--) undo[i](); };
}
function refresh(chain){ game.updateCaches(); game.resPool.updateMaxValueAll();
  for(const c of chain) if(c.item&&c.item.upgrades){ try{ game.upgrade(c.item.upgrades); }catch(e){} } }
function chainCost(chain,sn,capRes){ const nd={};
  for(const c of chain){
    if(c.type==='bld'){ let pr; try{ pr=game.bld.getPrices(c.item.name); }catch(e){ pr=[]; } addPrices(nd,pr,sn,capRes,c.n||1); }
    else if(c.type==='ship'){ const cr=game.getResCraftRatio('ship'); addPrices(nd,game.workshop.getCraft('ship').prices,sn,capRes,c.n/(1+cr)); }
    else addPrices(nd,c.item.prices||[],sn,capRes); }
  return nd; }
const sn0=snap(); sn0.stockLH=game.bld.getPrices('logHouse')[0].val;
FLEX=false; const P0fixed=plan(sn0,{},[]); FLEX=true;
const P0=plan(sn0,{},[]);
const T0=P0.T;
function evalChain(label,chain,extraSan){
  if(!budget()) return {label:label+' (skipped: time budget)',d:-Infinity,Ta:Infinity,bind:'-',mix:{hut:0,logHouse:0,mansion:0},len:chain.length};
  const capRes=new Set(); const cost=chainCost(chain,sn0,capRes);
  const undo=applyChain(chain); let p, san;
  try{ refresh(chain); const sn=snap(); p=plan(sn,cost,capRes); if(extraSan) san=extraSan(); }
  finally{ undo(); refresh(chain); }
  const d=isFinite(T0)?(isFinite(p.T)?T0-p.T:-Infinity):(isFinite(p.T)?1e12-p.T:-Infinity);
  return {label,d,Ta:p.T,bind:p.bind,mix:p.extra,len:chain.length,san};
}
const res=[]; const t0ms=Date.now(); const budget=()=>Date.now()-t0ms<60000;
for(const b of game.bld.buildingsData){ if(!b.unlocked||HOUSE[b.name]) continue; res.push(evalChain('bld '+b.name,[{type:'bld',item:b}])); }
for(const u of game.workshop.upgrades){ if(u.researched) continue; const ch=upgChain(u.name,[]);
  if(ch.length>7) continue; res.push(evalChain('upg '+u.name+(ch.length>1?' via '+ch.slice(0,-1).map(c=>c.item.name).join('>'):''),ch)); }
for(const t of game.science.techs){ if(t.researched) continue; const ch=techChain(t.name,[]); if(ch.length>4) continue;
  res.push(evalChain('tech '+t.name+(ch.length>1?' via '+ch.slice(0,-1).map(c=>c.item.name).join('>'):''),ch)); }
for(const p of game.science.policies||[]){ if(p.researched||p.blocked||!p.unlocked) continue; res.push(evalChain('pol '+p.name,[{type:'pol',item:p}])); }
for(const n of [10,50,150]) res.push(evalChain('ships +'+n,[{type:'ship',n}]));
/* Fascism chain: Mechanization (+missing techs) -> factory -> Fascism policy */
{ const fas=game.science.getPolicy('fascism');
  if(fas&&!fas.researched){ const ch=techChain('mechanization',[]); const f=game.bld.get('factory');
    if(f&&f.val===0) ch.push({type:'bld',item:f});
    ch.push({type:'pol',item:fas});
    res.push(evalChain('chain fascism via '+ch.slice(0,-1).map(c=>c.item.name).join('>'),ch,
      ()=>'logHouse price x'+Math.round(game.bld.getPrices('logHouse')[0].val/sn0.stockLH*100)/100)); } }
res.sort((a,b)=>b.d-a.d);
const fmt=r=>r.label+' dT '+fy(r.d)+'y (T '+fy(r.Ta)+', bind '+r.bind+', mix h'+r.mix.hut+'/l'+r.mix.logHouse+'/m'+r.mix.mansion+')'+(r.san?' '+r.san:'');
const out={};
const k=game.village.getKittens();
out.head='y'+game.calendar.year+' kittens '+k+'/'+game.village.maxKittens+' T130 '+(isFinite(T0)?fy(T0)+'y':'unreachable ('+P0.bind+')')+' reach '+P0.reach+' cands '+res.length+' | fixed-jobs T '+fy(P0fixed.T)+'y bind '+P0fixed.bind+' | pool '+sn0.pool+' kittens';
const hv=n=>{ const b=game.bld.get(n); return b?b.val:0; };
out.mix='hut '+hv('hut')+'+'+P0.extra.hut+', logHouse '+hv('logHouse')+'+'+P0.extra.logHouse+', mansion '+hv('mansion')+'+'+P0.extra.mansion+(game.bld.get('mansion').unlocked?'':' (mansion locked)');
out.bind=P0.bind+' | '+Object.entries(P0.times).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,t])=>n+' '+fy(t)+'y').join(', ')+' | trades '+Math.round(P0.trades);
const gr=sn0.rate.gold, tradesY=gr>0?gr*YEAR/sn0.tradeIn.gold:0;
out.ti='ships '+R('ship').value+' Ti/trade '+(Math.round(sn0.tpt*100)/100)+' gold/s '+(Math.round(gr*100)/100)+' -> '+Math.round(tradesY)+' trades/y = '+Math.round(tradesY*sn0.tpt)+' Ti/y (gold-limited); Ti stock '+Math.round(R('titanium').value)+'/'+Math.round(R('titanium').maxValue)+' natural '+Math.round(sn0.rate.titanium*YEAR)+'/y; zebras '+(zeb&&zeb.unlocked?'ok standing '+Math.round(game.diplomacy.getFinalStanding(zeb)*100)/100:'locked');
try{ const ph=kgAuto.dbg.planHousing(); out.ph='script planHousing(target '+kgAuto.settings.goal.targetKittens+'): h'+ph.counts.hut.plan+'/l'+ph.counts.logHouse.plan+'/m'+ph.counts.mansion.plan+' reach '+ph.reachable+' '+fy(ph.totalSecs)+'y'; }catch(e){ out.ph='planHousing err '+e.message; }
const watch=['ships +10','ships +50','ships +150','upg concreteHuts','chain fascism','tech mechanization','upg geodesy','bld smelter','bld tradepost'];
out.watch=watch.map(w=>{ const i=res.findIndex(r=>r.label.startsWith(w)); return i<0?w+' n/a':w+' #'+(i+1)+' '+fy(res[i].d)+'y'; }).join(' | ');
res.slice(0,10).forEach((r,i)=>{ out['r'+(i+1)]=fmt(r); });
const fz=res.find(r=>r.label.startsWith('chain fascism')); if(fz) out.fascism=fmt(fz);
const ch=res.find(r=>r.label.startsWith('upg concreteHuts')); if(ch) out.concreteHuts=fmt(ch);
return out;
})()
