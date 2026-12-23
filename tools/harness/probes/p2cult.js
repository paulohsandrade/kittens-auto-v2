(()=>{
/* P2b step 0 (read-only): price culture storage to 15k (Fascism) as a greedy mix of the culture buildings, ziggurats
   (cultureMaxRatio +0.08 of the pre-ratio cap; megaliths priced through costWS) and Basilica (+125 per temple, one
   time), with and without Basilica. Cost in village-years of work (costWS / kittens / year). Plus Fascism chain dT. */
try{
const d=kgAuto.dbg, Y=400*(game.calendar.ticksPerDay||10)/(game.ticksPerSecond||5), k=Math.max(1,game.village.getKittens());
const cult=game.resPool.get('culture'), R0=game.getEffect('cultureMaxRatio')||0, NEED=15000;
const temples=game.bld.get('temple').val, basOn=game.religion.getRU('basilica').on>0;
const run=(useBas)=>{
  let base=cult.maxValue/(1+R0), ratio=R0, total=0; const mix={};
  const opts=[];
  for(const b of game.bld.buildingsData){ if(!b.unlocked) continue; const add=(d.bldEffects(b).cultureMax)||0; if(add>0) opts.push({name:b.name,add,k:0}); }
  opts.push({name:'ziggurat',zig:true,k:0});
  let bas=useBas&&!basOn;
  for(let i=0;i<500&&base*(1+ratio)<NEED;i++){
    let pick=null,pc=0,pa=0;
    for(const o of opts){ const pr=game.bld.getPrices(o.name,o.k); const c=d.costWS(pr,-1); const a=o.zig?0.08*base:o.add*(1+ratio); if(!(a>0)||!isFinite(c)) continue; if(!pick||c/a<pc/pa){pick=o;pc=c;pa=a;} }
    if(bas){ const c=d.costWS([{name:'gold',val:750},{name:'faith',val:1250}]), a=125*temples*(1+ratio); if(isFinite(c)&&(!pick||c/a<pc/pa)){ total+=c; base+=125*temples; mix.basilica=1; bas=false; continue; } }
    if(!pick) break;
    total+=pc; mix[pick.name]=(mix[pick.name]||0)+1; if(pick.zig) ratio+=0.08; else base+=pick.add; pick.k++;
  }
  return 'cap '+Math.round(base*(1+ratio))+' cost '+(total/k/Y).toFixed(1)+'y '+Object.entries(mix).map(([a,b])=>b+' '+a).join(' + ');
};
const out={head:'y'+game.calendar.year+' kittens '+k+' culture '+Math.round(cult.value)+'/'+Math.round(cult.maxValue)+' ratio '+R0+' temples '+temples+' basilica '+(basOn?'on':'off')+' megalith '+Math.round(game.resPool.get('megalith').value)+' zig '+game.bld.get('ziggurat').val,
  withBasilica:run(true), noBasilica:run(false),
  megalithWS:(d.costWS([{name:'megalith',val:1}])/k/Y*1000).toFixed(2)+'y per 1000'};
for(const m of kgAuto.settings.milestones){ const steps=d.chainSteps(m); if(!steps){out[m.id]='done/blocked';continue;}
  const all=[]; for(const s of steps){ const pr=s.type==='tech'?game.science.getPrices(s.item):(s.type==='bld'?game.bld.getPrices(s.name):s.item.prices); for(const q of pr) all.push({name:q.name,val:q.val}); }
  out[m.id]='dT '+(d.T130.chainDelta(m.id,steps.map(s=>({type:s.type,item:s.item,n:s.n})),all)/Y).toFixed(1)+'y steps '+steps.map(s=>s.name).join('>'); }
return out;
}catch(e){ return {err:String(e&&e.stack||e).slice(0,400)}; }
})()
