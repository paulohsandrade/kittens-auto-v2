const CORE='D:/claude-projects/kittens-auto-v2/tools/core/';const w=process.stdout.write.bind(process.stdout);console.log=console.info=console.warn=()=>{};
const {boot}=require(CORE+'l2');const {game,load}=boot();load('-');
const p=a=>(a||[]).map(x=>x.name+':'+x.val).join(',');const e=o=>Object.entries(o||{}).filter(x=>x[1]).map(x=>x[0]+'='+x[1]).join(' ');
const ul=o=>Object.entries(o||{}).map(([k,v])=>k+'['+v+']').join(' ');
let s='## BLD\n';for(const b of game.bld.buildingsData){const st=b.stages?b.stages[0]:b;s+=[b.name,'r'+(st.priceRatio||b.priceRatio),p(st.prices||b.prices),'E{'+e(b.effects)+'}','U{'+ul(b.unlocks)+'}','ur='+b.unlockRatio+(b.defaultUnlockable?' def':'')+(b.requiredTech?' req='+b.requiredTech:'')].join(' | ')+'\n';}
s+='## TECH\n';for(const b of game.science.techs)s+=[b.name,p(b.prices),'E{'+e(b.effects)+'}','U{'+ul(b.unlocks)+'}'].join(' | ')+'\n';
s+='## POL\n';for(const b of game.science.policies)s+=[b.name,p(b.prices),'E{'+e(b.effects)+'}','U{'+ul(b.unlocks)+'}','B['+(b.blocks||[])+']'].join(' | ')+'\n';
s+='## UPG\n';for(const b of game.workshop.upgrades)s+=[b.name,p(b.prices),'E{'+e(b.effects)+'}','U{'+ul(b.unlocks)+'}',b.unlocked?'START':''].join(' | ')+'\n';
s+='## CRAFT\n';for(const b of game.workshop.crafts)s+=[b.name,p(b.prices)].join(' | ')+'\n';
s+='## REL\n';for(const b of game.religion.religionUpgrades)s+=[b.name,p(b.prices),'faith'+b.faith,'r'+b.priceRatio,'E{'+e(b.effects)+'}'].join(' | ')+'\n';
s+='## JOBS\n';for(const b of game.village.jobs)s+=[b.name,JSON.stringify(b.modifiers||{})].join(' | ')+'\n';
w(s,()=>process.exit(0));
