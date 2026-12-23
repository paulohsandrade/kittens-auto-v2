(()=>{const b=game.bld,r=n=>game.resPool.get(n),f=x=>Math.round(x);
const bl=['library','academy','observatory','warehouse','barn','harbor'].map(n=>n+':'+b.get(n).val+(b.get(n).unlocked?'':'(L)')+' ['+b.getPrices(n).map(p=>p.name+' '+f(p.val)+'/'+f(r(p.name).maxValue)).join(', ')+']');
const techs=game.science.techs.filter(t=>t.unlocked&&!t.researched).map(t=>t.name+':'+t.prices.map(p=>p.name+' '+f(p.val)).join('+'));
return {sci:f(r('science').value)+'/'+f(r('science').maxValue), bl, techs, target:kgAuto.state.target&&kgAuto.state.target.name+' | '+kgAuto.state.target.why};})()
