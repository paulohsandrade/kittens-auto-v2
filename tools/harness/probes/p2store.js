(()=>{
/* P2b check (read-only): which science/culture storage boosters exist and are owned (ERA_PLAN P2b, docs/plans/p2b-storage.md). */
const R=n=>game.resPool.get(n), B=n=>game.bld.get(n), W=n=>game.workshop.get(n), RU=n=>game.religion.getRU(n);
const st=x=>x?(x.researched||x.on?'done':(x.unlocked?'open':'locked')):'n/a';
const bl=n=>{const b=B(n); return n+' '+(b?b.val+(b.unlocked?'':'(L)'):'-');};
const cr=n=>{const c=game.workshop.getCraft(n), r=R(n); return n+' '+(r?Math.round(r.value):'-')+(c&&c.unlocked?'':'(L)');};
return {
  head:'y'+game.calendar.year+' kittens '+game.village.getKittens()+' sci '+Math.round(R('science').maxValue)+' cult '+Math.round(R('culture').maxValue)+' faith '+Math.round(R('faith').value)+'/'+Math.round(R('faith').maxValue)+' totalFaith '+Math.round(game.religion.faith||0)+' gold '+Math.round(R('gold').value)+'/'+Math.round(R('gold').maxValue),
  bld:['library','academy','observatory','biolab','temple','chapel','amphitheatre','ziggurat'].map(bl).join(' '),
  upg:'astrolabe '+st(W('astrolabe'))+' titaniumMirrors '+st(W('titaniumMirrors'))+' scholasticism '+st(RU('scholasticism'))+' basilica '+st(RU('basilica'))+' stainedGlass '+st(RU('stainedGlass'))+' biology '+st(game.science.get('biology')),
  crafts:['manuscript','compedium','megalith','scaffold','blueprint'].map(cr).join(' '),
  eff:'sciMax bld '+Math.round(game.bld.getEffect('scienceMax'))+' ws '+Math.round((game.workshop.effectsBase||{}).scienceMax||0)+' | cultMax bld '+Math.round(game.bld.getEffect('cultureMax'))+' ws '+Math.round((game.workshop.effectsBase||{}).cultureMax||0)+' ratio '+game.getEffect('cultureMaxRatio')+' libraryRatio '+game.getEffect('libraryRatio'),
  next:['observatory','temple','chapel','ziggurat'].map(n=>n+' '+JSON.stringify(game.bld.getPrices(n).map(p=>[p.name,Math.round(p.val)]))).join(' | ')
};
})()
