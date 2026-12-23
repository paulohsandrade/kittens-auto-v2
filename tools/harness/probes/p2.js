(()=>{
/* P2 check (read-only): culture cap vs Fascism (15000 culture) and where the Mechanization / factory / Fascism /
   Concrete Huts chain stands. */
const R=n=>game.resPool.get(n), S=n=>game.science.get(n), W=n=>game.workshop.get(n);
const fas=game.science.getPolicy('fascism'), c=R('culture');
const st=x=>x?(x.researched?'done':(x.unlocked?'open':'locked')):'n/a';
return {
  head:'y'+game.calendar.year+' kittens '+game.village.getKittens(),
  culture:Math.round(c.value)+'/'+Math.round(c.maxValue)+' (+'+Math.round(game.getResourcePerTick('culture',true)*game.ticksPerSecond*4000)/10+'/10y) fascism needs 15000',
  chain:'indus '+st(S('industrialization'))+' mech '+st(S('mechanization'))+' factory '+game.bld.get('factory').val+' fascism '+st(fas)+(fas&&fas.blocked?' BLOCKED':'')+' strenghten '+st(W('strenghtenBuild'))+' concreteHuts '+st(W('concreteHuts')),
  sci:Math.round(R('science').value)+'/'+Math.round(R('science').maxValue)+' bp '+Math.round(R('blueprint').value)+' concrete '+Math.round(R('concrate').value),
  cultSrc:['library','academy','amphitheatre','chapel','temple','ziggurat'].map(n=>{const b=game.bld.get(n); return n+' '+(b?b.val+(b.unlocked?'':'(locked)'):'-');}).join(' ')+' manuscripts '+Math.round(R('manuscript').value)+' cultureMax eff '+Math.round(game.getEffect('cultureMax'))+' ratio '+game.getEffect('cultureMaxRatio')+' chapel next '+JSON.stringify(game.bld.getPrices('chapel').map(p=>[p.name,Math.round(p.val)])),
  pols:game.science.policies.filter(p=>p.researched).map(p=>p.name).join(',')
};
})()
