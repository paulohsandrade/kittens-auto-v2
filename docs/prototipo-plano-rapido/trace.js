// Read-only tracer: plays one game with the unmodified v2 script on the real core and logs what was bought and when.
const fs=require('fs'),path=require('path');
const CORE='D:/claude-projects/kittens-auto-v2/tools/core/';
const seed=Number(process.argv[2]||1), out=process.argv[3], script=process.argv[4]||'D:/claude-projects/kittens-auto-v2/kittens-auto.js';
const write=process.stdout.write.bind(process.stdout);
console.log=console.info=console.warn=()=>{};console.error=()=>{};
process.env.KG_FAST_CORE='1';
(async()=>{
const {boot}=require(CORE+'l2'),cap=require(CORE+'l5cap');
const {game,load}=boot(); Math.random=cap.rng(seed); load('-'); cap.settleLoad(game); cap.installDom(game); game.checkEldermass(); game.save=()=>{};
global.KGA_MANUAL=true; localStorage.setItem('kgAuto.settings.v2',JSON.stringify({enabled:true}));
new Function(fs.readFileSync(script,'utf8'))();
for(let i=0;i<100&&!global.kgAuto;i++)await new Promise(r=>setTimeout(r,50));
const ka=global.kgAuto, integ=require(CORE+'integrate').createIntegrator(game);
const fd=fs.openSync(out,'w'); const log=o=>fs.writeSync(fd,JSON.stringify(o)+'\n');
const counts=()=>{const c={};
 for(const b of game.bld.buildingsData)if(b.val)c['b:'+b.name]=b.val;
 for(const t of game.science.techs)if(t.researched)c['t:'+t.name]=1;
 for(const t of game.science.policies)if(t.researched)c['p:'+t.name]=1;
 for(const u of game.workshop.upgrades)if(u.researched)c['u:'+u.name]=1;
 for(const u of game.religion.religionUpgrades)if(u.val)c['r:'+u.name]=u.val;
 return c;};
const jobs=()=>{const j={};for(const x of game.village.jobs)if(x.value)j[x.name]=x.value;return j;};
let flow={},trades=0;
const res=()=>{const r={};for(const x of game.resPool.resources)if(x.value||x.maxValue)r[x.name]=[+x.value.toFixed(3),+(x.maxValue||0).toFixed(1),+(game.getResourcePerTick(x.name,true)||0).toFixed(5)];return r;};
let prev={},ly=-1,t=0,pj='';
const st=()=>game.stats.getStat('totalTrades').val;
const eff=['happiness'];
while(t<3200000){
 integ.run(20);t+=20;
 const b4={};for(const x of game.resPool.resources)b4[x.name]=x.value;
 const cr0=game.stats.getStat('totalTrades').val;
 ka.cycle();
 for(const x of game.resPool.resources){const d=x.value-b4[x.name];if(d)flow[x.name]=(flow[x.name]||0)+d;}
 const c=counts();const d={};let n=0;for(const k in c)if(c[k]!==prev[k]){d[k]=c[k];n++;}
 if(n)log({t,k:game.village.getKittens(),d});
 prev=c;
 if(game.calendar.year!==ly&&game.calendar.year%5===0){ly=game.calendar.year;log({t,y:ly,k:game.village.getKittens(),mk:game.village.maxKittens,hap:+game.village.happiness.toFixed(4),jobs:jobs(),res:res(),flow,trades:st(),craft:+game.getResCraftRatio('beam').toFixed(4),goal:ka.mem.goal&&ka.mem.goal.name||ka.state.target&&ka.state.target.name,smelt:game.bld.get('smelter').on});flow={};}
 if(game.village.getKittens()>=130)break;
}
log({end:t,y:game.calendar.year,k:game.village.getKittens(),dead:game.deadKittens,c:counts(),jobs:jobs(),res:res()});
fs.closeSync(fd); write('T '+(t/4000).toFixed(1)+'\n',()=>process.exit(0));
})();
