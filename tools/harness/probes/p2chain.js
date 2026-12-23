(()=>{
/* P2 chain values (read-only): chain delta-T per milestone and the work time of the storage it needs, with the
   normal storage budget and with no budget. */
try{
const S=kgAuto.settings, d=kgAuto.dbg, Y=400*(game.calendar.ticksPerDay||10)/(game.ticksPerSecond||5), k=Math.max(1,game.village.getKittens());
const out={head:'y'+game.calendar.year+' kittens '+k+' sci '+Math.round(game.resPool.get('science').value)+'/'+Math.round(game.resPool.get('science').maxValue)+' culture cap '+Math.round(game.resPool.get('culture').maxValue)};
for(const m of S.milestones){ const steps=d.chainSteps(m); if(!steps){ out[m.id]='done/blocked'; continue; }
  const all=[]; for(const s of steps){ const pr=s.type==='tech'?game.science.getPrices(s.item):(s.type==='upg'?s.item.prices:(s.type==='bld'?game.bld.getPrices(s.name):s.item.prices)); for(const q of pr) all.push({name:q.name,val:q.val}); }
  const dT=d.T130.chainDelta(m.id,steps.map(s=>({type:s.type,item:s.item,n:s.n})),all);
  const need={}; for(const q of all) need[q.name]=Math.max(need[q.name]||0,q.val);
  const st=[]; const keep=S.storageMaxSec;
  for(const n in need){ const r=game.resPool.get(n); if(!r||!(r.maxValue>0)||need[n]<=r.maxValue) continue;
    const a=d.storageFor(n,need[n],0,true); S.storageMaxSec=1e12; const b=d.storageFor(n,need[n],0,true); S.storageMaxSec=keep;
    st.push(n+' '+Math.round(need[n])+'>'+Math.round(r.maxValue)+': budget '+(a?(a.total/k/Y).toFixed(1)+'y':'OUT')+', free '+(b?(b.total/k/Y).toFixed(1)+'y '+b.mix:'none')); }
  out[m.id]='dT '+(dT/Y).toFixed(1)+'y steps '+steps.map(s=>s.name).join('>')+' | '+st.join(' | ');
}
out.budget='storageMaxSec '+S.storageMaxSec+' = '+(S.storageMaxSec/Y).toFixed(1)+'y of village work';
return out;
}catch(e){ return {err:String(e&&e.stack||e).slice(0,400)}; }
})()
