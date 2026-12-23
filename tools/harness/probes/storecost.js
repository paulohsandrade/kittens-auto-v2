(()=>{const s0=kgAuto.dbg.storageFor('science',100000);const d0=s0?s0.name+' x'+s0.steps+' '+Math.round(s0.total/game.village.getKittens())+'s '+s0.mix:'none';kgAuto.settings.storageMaxSec=1e9;const r=n=>game.resPool.get(n),f=x=>Math.round(x),d=kgAuto.dbg,k=game.village.getKittens();
const one=(res,need)=>{const s=d.storageFor(res,need);return res+' '+f(need)+': '+(s?(s.kind+' '+s.name+' x'+s.steps+' '+f(s.total/k)+'s/village '+s.why):'none');};
const cp=game.workshop.getCraft('compedium');
return {d0,y:game.calendar.year,k,obsE:Math.round(kgAuto.dbg.bldEffects(game.bld.get('observatory')).scienceMax),ind:JSON.stringify(game.science.get('industrialization').prices),sci:f(r('science').value)+'/'+f(r('science').maxValue),bldSci:f(game.bld.getEffect('scienceMax')),comp:f(r('compedium').value),man:f(r('manuscript').value),
 compWS:f(d.costWS(cp.prices)),obsWS:f(d.costWS(game.bld.getPrices('observatory'))),obsP:JSON.stringify(game.bld.getPrices('observatory').map(p=>p.name+f(p.val))),
 rows:[one('science',100000),one('culture',r('culture').maxValue*1.5)],
 target:kgAuto.state.target&&kgAuto.state.target.name+' | '+kgAuto.state.target.why};})()
