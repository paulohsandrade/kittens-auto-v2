(()=>{const S=kgAuto.settings;S.compendiumCapCredit=true;S.storageChain=true;const f=x=>Math.round(x),d=kgAuto.dbg,r=n=>game.resPool.get(n),st=kgAuto.state;
const tc=d.techCandidate();
return {sci:f(r('science').value)+'/'+f(r('science').maxValue)+' '+(game.getResourcePerTick('science',true)*5).toFixed(2)+'/s',comp:f(r('compedium').value),man:f(r('manuscript').value)+' '+(game.getResourcePerTick('manuscript',true)*5).toFixed(2),cul:f(r('culture').value)+'/'+f(r('culture').maxValue),
tc:tc&&(tc.name+' eta '+f(tc.eta)+' block '+tc.block),cands:(st.goalCands||[]).map(c=>c.name+' eta '+f(c.eta)+' sc '+f(c.score)),jt:JSON.stringify(st.jobTargets),
techs:game.science.techs.filter(t=>t.unlocked&&!t.researched).map(t=>t.name+':'+t.prices.map(p=>p.name+' '+f(p.val)).join('+')).join(' ; ')};})()
