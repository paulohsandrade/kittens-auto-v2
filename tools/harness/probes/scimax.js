(()=>{const b=game.bld,r=n=>game.resPool.get(n),f=x=>Math.round(x),d=kgAuto.dbg;
const rows=b.buildingsData.filter(x=>x.unlocked&&(d.bldEffects(x).scienceMax>0)).map(x=>x.name+':'+x.val+' +'+f(d.bldEffects(x).scienceMax)+' ['+b.getPrices(x.name).map(p=>p.name+' '+f(p.val)+'/'+f(r(p.name).maxValue)).join(', ')+']');
const s=d.storageFor('science',75000);
const techs=game.science.techs.filter(t=>t.unlocked&&!t.researched).map(t=>t.name+':'+t.prices.map(p=>p.name+' '+f(p.val)).join('+'));
return {y:game.calendar.year,k:game.village.getKittens(),sci:f(r('science').value)+'/'+f(r('science').maxValue),wood:f(r('wood').maxValue),comp:f(r('compedium').value),rows,pick:s&&(s.name+' x'+s.steps+' '+f(s.total)),techs,target:kgAuto.state.target&&kgAuto.state.target.name+' | '+kgAuto.state.target.why};})()
